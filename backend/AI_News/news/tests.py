import time
from types import SimpleNamespace
from unittest.mock import patch

import pytest
from django.core.management import call_command
from rest_framework.test import APIClient

from .models import Article, Category, Feed
from .seed_feeds import SEED_FEEDS
from .tasks import fetch_all_feeds, fetch_feed, summarize_article


def make_entry(guid, title='A title', link=None, summary='Some summary text.', tags=None):
    return SimpleNamespace(
        id=guid,
        link=link or f'https://example.com/{guid}',
        title=title,
        summary=summary,
        published_parsed=time.gmtime(),
        tags=tags or [],
        media_content=[],
        links=[],
    )


def make_parsed(entries, bozo=False, bozo_exception=None):
    return SimpleNamespace(bozo=bozo, bozo_exception=bozo_exception, entries=entries)


@pytest.fixture
def feed():
    return Feed.objects.create(name='Test Feed', url='https://example.com/feed.xml', category=Category.TECH)


@pytest.fixture(autouse=True)
def mock_graphrag_ingestion():
    # fetch_feed chains graphrag.tasks.build_article_graph.delay() after
    # every new article, same as summarize_article - and since conftest.py
    # makes Celery tasks run eagerly (synchronously) under pytest, that would
    # otherwise make these RSS-ingestion tests also exercise entity/relation
    # extraction and a real ChromaDB embed call (an ~80MB default-model
    # download on a cold cache) as an unrelated side effect. graphrag has its
    # own test coverage for that pipeline - these tests shouldn't depend on it.
    with patch('graphrag.tasks.build_article_graph.delay'):
        yield


@pytest.mark.django_db
class TestFetchFeed:
    def test_creates_articles_from_entries(self, feed):
        parsed = make_parsed([make_entry('guid-1', title='First'), make_entry('guid-2', title='Second')])
        with patch('news.tasks.feedparser.parse', return_value=parsed):
            created = fetch_feed(feed.id)

        assert created == 2
        assert Article.objects.count() == 2
        assert set(Article.objects.values_list('title', flat=True)) == {'First', 'Second'}

    def test_dedupes_by_guid_on_second_fetch(self, feed):
        parsed = make_parsed([make_entry('guid-1')])
        with patch('news.tasks.feedparser.parse', return_value=parsed):
            first_run = fetch_feed(feed.id)
            second_run = fetch_feed(feed.id)

        assert first_run == 1
        assert second_run == 0
        assert Article.objects.count() == 1

    def test_isolates_parse_errors_without_raising(self, feed):
        parsed = make_parsed([], bozo=True, bozo_exception=Exception('malformed xml'))
        with patch('news.tasks.feedparser.parse', return_value=parsed):
            created = fetch_feed(feed.id)

        assert created == 0
        feed.refresh_from_db()
        assert feed.last_fetch_status.startswith('error:')

    def test_records_success_status(self, feed):
        parsed = make_parsed([make_entry('guid-1')])
        with patch('news.tasks.feedparser.parse', return_value=parsed):
            fetch_feed(feed.id)

        feed.refresh_from_db()
        assert feed.last_fetch_status == 'ok: 1 new'
        assert feed.last_fetched_at is not None

    def test_inactive_feed_is_skipped(self, feed):
        feed.is_active = False
        feed.save()
        parsed = make_parsed([make_entry('guid-1')])
        with patch('news.tasks.feedparser.parse', return_value=parsed) as mocked_parse:
            created = fetch_feed(feed.id)

        assert created == 0
        mocked_parse.assert_not_called()

    def test_parse_exception_is_caught_and_recorded(self, feed):
        with patch('news.tasks.feedparser.parse', side_effect=ConnectionError('DNS failure')):
            created = fetch_feed(feed.id)

        assert created == 0
        feed.refresh_from_db()
        assert feed.last_fetch_status == 'error: DNS failure'
        assert feed.last_fetched_at is not None

    def test_oversized_fields_are_clamped_not_dropped(self, feed):
        entry = SimpleNamespace(
            id='g' * 900,
            link='https://example.com/' + 'l' * 1200,
            title='Oversized entry',
            summary='fine',
            published_parsed=time.gmtime(),
            tags=[],
            media_content=[{'url': 'https://example.com/' + 'i' * 1200}],
            links=[],
        )
        parsed = make_parsed([entry])
        with patch('news.tasks.feedparser.parse', return_value=parsed):
            created = fetch_feed(feed.id)

        assert created == 1
        article = Article.objects.get()
        assert len(article.guid) == 500
        assert len(article.link) == 1000
        assert len(article.image_url) == 1000

    def test_dedup_race_is_isolated_not_fatal(self, feed):
        # Pre-create the row to simulate a concurrent fetch winning the race
        # between our exists-check and our create() call.
        Article.objects.create(
            feed=feed, guid='racing-guid', link='https://x.test/a', title='Already there',
            source=feed.name, category=Category.TECH,
        )
        parsed = make_parsed([make_entry('racing-guid'), make_entry('unique-guid')])

        with patch('news.tasks.feedparser.parse', return_value=parsed), \
                patch('news.tasks.Article.objects.filter') as mocked_filter:
            # Simulate the dedup query missing the race winner (stale read).
            mocked_filter.return_value.values_list.return_value = []
            created = fetch_feed(feed.id)

        assert created == 1
        assert Article.objects.filter(guid='unique-guid').exists()

    def test_dedup_is_a_single_batched_query_not_one_per_entry(self, feed):
        # fetch_feed's only Article.objects.filter() call is the batched
        # guid__in dedup lookup before the loop - spy on it (wraps=, so the
        # real query still runs) and assert it's called once regardless of
        # entry count, proving the old per-entry exists() N+1 is gone.
        entries = [make_entry(f'guid-{i}') for i in range(5)]
        parsed = make_parsed(entries)
        real_filter = Article.objects.filter

        with patch('news.tasks.feedparser.parse', return_value=parsed), \
                patch('news.tasks.Article.objects.filter', wraps=real_filter) as mocked_filter:
            created = fetch_feed(feed.id)

        assert created == 5
        assert mocked_filter.call_count == 1


@pytest.mark.django_db
class TestArticleModel:
    def test_read_time_is_based_on_word_count(self, feed):
        article = Article.objects.create(
            feed=feed, guid='g1', link='https://x.test/1', title='T', source=feed.name,
            category=Category.TECH, content=' '.join(['word'] * 400),
        )
        assert article.read_time == 2

    def test_read_time_minimum_is_one(self, feed):
        article = Article.objects.create(
            feed=feed, guid='g1', link='https://x.test/1', title='T', source=feed.name,
            category=Category.TECH, content='short',
        )
        assert article.read_time == 1


@pytest.fixture
def api_client():
    return APIClient()


@pytest.mark.django_db
class TestArticleAPI:
    def _make_article(self, feed, guid, category, title):
        return Article.objects.create(
            feed=feed, guid=guid, link=f'https://x.test/{guid}', title=title,
            source=feed.name, category=category, excerpt='Some excerpt about the topic.',
        )

    def test_list_is_public(self, api_client, feed):
        self._make_article(feed, 'g1', Category.TECH, 'Tech article')
        response = api_client.get('/api/articles/')

        assert response.status_code == 200
        assert response.data['count'] == 1

    def test_filters_by_category(self, api_client, feed):
        self._make_article(feed, 'g1', Category.TECH, 'Tech article')
        self._make_article(feed, 'g2', Category.SPORTS, 'Sports article')

        response = api_client.get('/api/articles/', {'category': 'Sports'})

        assert response.data['count'] == 1
        assert response.data['results'][0]['title'] == 'Sports article'

    def test_filters_by_multiple_categories(self, api_client, feed):
        # Comma-separated categories - the personalized dashboard's "All"
        # view uses this to mean "all of my preferred categories", not
        # every article on the site.
        self._make_article(feed, 'g1', Category.TECH, 'Tech article')
        self._make_article(feed, 'g2', Category.SPORTS, 'Sports article')
        self._make_article(feed, 'g3', Category.HEALTH, 'Health article')

        response = api_client.get('/api/articles/', {'category': 'Tech,Sports'})

        titles = {result['title'] for result in response.data['results']}
        assert response.data['count'] == 2
        assert titles == {'Tech article', 'Sports article'}

    def test_search_matches_title(self, api_client, feed):
        self._make_article(feed, 'g1', Category.TECH, 'Quantum computing breakthrough')
        self._make_article(feed, 'g2', Category.TECH, 'Unrelated headline')

        response = api_client.get('/api/articles/', {'search': 'quantum'})

        assert response.data['count'] == 1

    def test_detail_includes_content_list_does_not(self, api_client, feed):
        article = self._make_article(feed, 'g1', Category.TECH, 'Tech article')
        article.content = 'Full article body.'
        article.save()

        list_response = api_client.get('/api/articles/')
        detail_response = api_client.get(f'/api/articles/{article.id}/')

        assert 'content' not in list_response.data['results'][0]
        assert detail_response.data['content'] == 'Full article body.'

    def test_isSaved_false_by_default(self, api_client, feed):
        self._make_article(feed, 'g1', Category.TECH, 'Tech article')
        response = api_client.get('/api/articles/')
        assert response.data['results'][0]['isSaved'] is False

    def test_related_returns_articles_sharing_entities(self, api_client, feed):
        from graphrag.models import Entity

        source = self._make_article(feed, 'g1', Category.TECH, 'Source article')
        related = self._make_article(feed, 'g2', Category.TECH, 'Related article')
        unrelated = self._make_article(feed, 'g3', Category.TECH, 'Unrelated article')
        entity = Entity.objects.create(normalized_name='openai', name='OpenAI')
        entity.articles.add(source, related)

        response = api_client.get(f'/api/articles/{source.id}/related/')

        titles = {result['title'] for result in response.data}
        assert response.status_code == 200
        assert titles == {'Related article'}
        assert unrelated.title not in titles

    def test_related_is_public(self, api_client, feed):
        article = self._make_article(feed, 'g1', Category.TECH, 'Tech article')
        response = api_client.get(f'/api/articles/{article.id}/related/')
        assert response.status_code == 200

    def test_related_with_no_entities_returns_empty_list(self, api_client, feed):
        article = self._make_article(feed, 'g1', Category.TECH, 'Tech article')
        response = api_client.get(f'/api/articles/{article.id}/related/')
        assert response.data == []


@pytest.fixture
def user(db):
    from accounts.models import CustomUser

    return CustomUser.objects.create_user(username='saver@example.com', email='saver@example.com', password='pw')


@pytest.fixture
def authed_client(user):
    client = APIClient()
    client.force_authenticate(user=user)
    return client


@pytest.mark.django_db
class TestSavedArticles:
    def _make_article(self, feed, guid='g1', title='An article'):
        return Article.objects.create(
            feed=feed, guid=guid, link=f'https://x.test/{guid}', title=title,
            source=feed.name, category=Category.TECH, excerpt='e',
        )

    def test_save_requires_authentication(self, api_client, feed):
        article = self._make_article(feed)
        response = api_client.post(f'/api/articles/{article.id}/save/')
        assert response.status_code in (401, 403)

    def test_save_then_article_shows_isSaved_true(self, authed_client, feed):
        article = self._make_article(feed)

        save_response = authed_client.post(f'/api/articles/{article.id}/save/')
        assert save_response.status_code == 201

        list_response = authed_client.get('/api/articles/')
        assert list_response.data['results'][0]['isSaved'] is True

    def test_save_is_idempotent(self, authed_client, feed, user):
        from .models import SavedArticle

        article = self._make_article(feed)
        authed_client.post(f'/api/articles/{article.id}/save/')
        authed_client.post(f'/api/articles/{article.id}/save/')

        assert SavedArticle.objects.filter(user=user, article=article).count() == 1

    def test_unsave_removes_it(self, authed_client, feed):
        article = self._make_article(feed)
        authed_client.post(f'/api/articles/{article.id}/save/')

        response = authed_client.delete(f'/api/articles/{article.id}/save/')

        assert response.status_code == 204
        assert authed_client.get('/api/articles/saved/').data['count'] == 0

    def test_saved_list_only_shows_own_saves(self, authed_client, feed, django_user_model):
        other_user = django_user_model.objects.create_user(
            username='other@example.com', email='other@example.com', password='pw',
        )
        mine = self._make_article(feed, guid='mine', title='Mine')
        theirs = self._make_article(feed, guid='theirs', title='Theirs')

        from .models import SavedArticle
        SavedArticle.objects.create(user=other_user, article=theirs)

        authed_client.post(f'/api/articles/{mine.id}/save/')

        response = authed_client.get('/api/articles/saved/')
        assert response.data['count'] == 1
        assert response.data['results'][0]['title'] == 'Mine'

    def test_saved_list_requires_authentication(self, api_client):
        response = api_client.get('/api/articles/saved/')
        assert response.status_code in (401, 403)


@pytest.mark.django_db
class TestSummarizeArticleTask:
    def test_populates_summary_field(self, feed, settings):
        settings.LLM_PROVIDER = 'mock'
        article = Article.objects.create(
            feed=feed, guid='g1', link='https://x.test/1', title='T', source=feed.name,
            category=Category.TECH, content='First sentence. Second sentence. Third sentence.',
        )

        summarize_article(article.id)

        article.refresh_from_db()
        assert article.summary == 'First sentence. Second sentence.'
        assert article.summary_generated_at is not None

    def test_missing_article_is_a_no_op(self):
        summarize_article(999999)  # should not raise

    def test_article_with_no_content_or_excerpt_is_skipped(self, feed):
        article = Article.objects.create(
            feed=feed, guid='g1', link='https://x.test/1', title='T', source=feed.name,
            category=Category.TECH, content='', excerpt='',
        )

        summarize_article(article.id)

        article.refresh_from_db()
        assert article.summary == ''
        assert article.summary_generated_at is None


@pytest.mark.django_db
class TestFetchAllFeeds:
    def test_fans_out_to_every_active_feed(self):
        active_1 = Feed.objects.create(name='A', url='https://x.test/a.xml', category=Category.TECH)
        active_2 = Feed.objects.create(name='B', url='https://x.test/b.xml', category=Category.WORLD)
        Feed.objects.create(name='C', url='https://x.test/c.xml', category=Category.SPORTS, is_active=False)

        with patch('news.tasks.fetch_feed.delay') as mocked_delay:
            count = fetch_all_feeds()

        assert count == 2
        called_ids = {call.args[0] for call in mocked_delay.call_args_list}
        assert called_ids == {active_1.id, active_2.id}

    def test_no_active_feeds_is_a_no_op(self):
        with patch('news.tasks.fetch_feed.delay') as mocked_delay:
            count = fetch_all_feeds()

        assert count == 0
        mocked_delay.assert_not_called()


@pytest.mark.django_db
class TestSeedFeedsCommand:
    def test_creates_all_seed_feeds(self):
        call_command('seed_feeds')
        assert Feed.objects.count() == len(SEED_FEEDS)

    def test_is_idempotent(self):
        call_command('seed_feeds')
        call_command('seed_feeds')
        assert Feed.objects.count() == len(SEED_FEEDS)

    def test_covers_all_eight_categories(self):
        call_command('seed_feeds')
        categories_present = set(Feed.objects.values_list('category', flat=True))
        assert categories_present == {choice.value for choice in Category}
