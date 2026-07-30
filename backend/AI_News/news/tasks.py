import logging
from datetime import datetime
from datetime import timezone as dt_timezone

import feedparser
from celery import shared_task
from django.utils import timezone

from .models import Article, Feed

logger = logging.getLogger(__name__)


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


@shared_task
def fetch_feed(feed_id):
    """Fetch one feed and create any new Article rows, deduped by guid."""
    try:
        feed = Feed.objects.get(pk=feed_id, is_active=True)
    except Feed.DoesNotExist:
        return 0

    parsed = feedparser.parse(feed.url)
    if parsed.bozo and not parsed.entries:
        feed.last_fetch_status = f'error: {parsed.bozo_exception}'
        feed.last_fetched_at = timezone.now()
        feed.save(update_fields=['last_fetch_status', 'last_fetched_at'])
        logger.warning('Feed fetch failed for %s: %s', feed.url, parsed.bozo_exception)
        return 0

    created_count = 0
    for entry in parsed.entries:
        guid = _entry_guid(entry)
        if not guid or Article.objects.filter(guid=guid).exists():
            continue
        article = Article.objects.create(
            feed=feed,
            guid=guid,
            link=getattr(entry, 'link', ''),
            title=(getattr(entry, 'title', '') or '(untitled)')[:500],
            source=feed.name,
            category=feed.category,
            tags=_entry_tags(entry),
            image_url=_entry_image(entry),
            excerpt=(getattr(entry, 'summary', '') or '')[:2000],
            content=getattr(entry, 'summary', '') or '',
            published_at=_entry_published(entry),
        )
        created_count += 1
        summarize_article.delay(article.id)

    feed.last_fetch_status = f'ok: {created_count} new'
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
