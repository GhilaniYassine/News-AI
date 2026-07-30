import time
from types import SimpleNamespace
from unittest.mock import patch

import pytest
from rest_framework.test import APIClient

from .models import Article, Category, Feed
from .tasks import fetch_feed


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
