import logging
from datetime import datetime
from datetime import timezone as dt_timezone

import feedparser
from celery import shared_task
from django.db import DataError, IntegrityError, transaction
from django.utils import timezone

from .models import Article, Feed

logger = logging.getLogger(__name__)

GUID_MAX_LENGTH = 500
LINK_MAX_LENGTH = 1000
TITLE_MAX_LENGTH = 500
IMAGE_URL_MAX_LENGTH = 1000
EXCERPT_MAX_LENGTH = 2000
STATUS_MAX_LENGTH = 255


def _clip(value, max_length):
    return (value or '')[:max_length]


def _entry_guid(entry):
    return getattr(entry, 'id', None) or getattr(entry, 'link', None)


def _entry_published(entry):
    parsed = getattr(entry, 'published_parsed', None) or getattr(entry, 'updated_parsed', None)
    if not parsed:
        return None
    return datetime(*parsed[:6], tzinfo=dt_timezone.utc)


def _entry_image(entry):
    for media in getattr(entry, 'media_content', None) or []:
        if media.get('url'):
            return media['url']
    for link in getattr(entry, 'links', None) or []:
        if link.get('type', '').startswith('image/') and link.get('href'):
            return link['href']
    return ''


def _entry_tags(entry):
    return [t.term for t in getattr(entry, 'tags', None) or [] if getattr(t, 'term', None)]


def _record_fetch_failure(feed, reason):
    feed.last_fetch_status = _clip(f'error: {reason}', STATUS_MAX_LENGTH)
    feed.last_fetched_at = timezone.now()
    feed.save(update_fields=['last_fetch_status', 'last_fetched_at'])
    logger.warning('Feed fetch failed for %s: %s', feed.url, reason)


@shared_task
def fetch_feed(feed_id):
    """Fetch one feed and create any new Article rows, deduped by guid."""
    # Local import (matching summarize_article's `from ai_agent import llm`
    # below) rather than a module-level one - avoids a hard load-time
    # dependency between the news and graphrag apps.
    from graphrag.tasks import build_article_graph

    try:
        feed = Feed.objects.get(pk=feed_id, is_active=True)
    except Feed.DoesNotExist:
        return 0

    try:
        parsed = feedparser.parse(feed.url)
    except Exception as exc:  # any transport/parse failure should be recorded, not crash the task
        _record_fetch_failure(feed, exc)
        return 0

    if parsed.bozo and not parsed.entries:
        _record_fetch_failure(feed, parsed.bozo_exception)
        return 0

    incoming_guids = {_entry_guid(entry) for entry in parsed.entries if _entry_guid(entry)}
    existing_guids = set(Article.objects.filter(guid__in=incoming_guids).values_list('guid', flat=True))

    created_count = 0
    for entry in parsed.entries:
        guid = _entry_guid(entry)
        if not guid or guid in existing_guids:
            continue
        try:
            # A savepoint, not a bare create(): if this task ever runs
            # inside an ambient transaction (e.g. under pytest-django's
            # per-test atomic wrapper, or a future caller with
            # ATOMIC_REQUESTS), an uncaught IntegrityError would otherwise
            # poison that entire outer transaction, not just this entry.
            with transaction.atomic():
                article = Article.objects.create(
                    feed=feed,
                    guid=_clip(guid, GUID_MAX_LENGTH),
                    link=_clip(getattr(entry, 'link', ''), LINK_MAX_LENGTH),
                    title=_clip(getattr(entry, 'title', '') or '(untitled)', TITLE_MAX_LENGTH),
                    source=feed.name,
                    category=feed.category,
                    tags=_entry_tags(entry),
                    image_url=_clip(_entry_image(entry), IMAGE_URL_MAX_LENGTH),
                    excerpt=_clip(getattr(entry, 'summary', ''), EXCERPT_MAX_LENGTH),
                    content=getattr(entry, 'summary', '') or '',
                    published_at=_entry_published(entry),
                )
        except (IntegrityError, DataError) as exc:
            # IntegrityError: a concurrent fetch created this guid first
            # (check-then-act race with the exists lookup above). DataError:
            # belt-and-suspenders for any value that slips past clamping.
            # Either way, skip this one entry rather than aborting the feed.
            logger.warning('Skipping entry for %s (guid=%s): %s', feed.url, guid, exc)
            continue
        existing_guids.add(guid)
        created_count += 1
        summarize_article.delay(article.id)
        build_article_graph.delay(article.id)

    feed.last_fetch_status = _clip(f'ok: {created_count} new', STATUS_MAX_LENGTH)
    feed.last_fetched_at = timezone.now()
    feed.save(update_fields=['last_fetch_status', 'last_fetched_at'])
    return created_count


@shared_task
def fetch_all_feeds():
    """Fan out fetch_feed across every active feed. One dead feed can't block the rest."""
    feed_ids = list(Feed.objects.filter(is_active=True).values_list('id', flat=True))
    for feed_id in feed_ids:
        fetch_feed.delay(feed_id)
    return len(feed_ids)


@shared_task
def summarize_article(article_id):
    """Populate Article.summary via the AI layer. Chained off ingestion, not on-demand,
    so /api/articles/ reads stay fast."""
    from ai_agent import llm

    try:
        article = Article.objects.get(pk=article_id)
    except Article.DoesNotExist:
        return

    text = article.content or article.excerpt
    if not text:
        return

    article.summary = llm.summarize(text)
    article.summary_generated_at = timezone.now()
    article.save(update_fields=['summary', 'summary_generated_at'])
