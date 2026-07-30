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

    def test_isSaved_false_by_default(self, api_client, feed):
        self._make_article(feed, 'g1', Category.TECH, 'Tech article')
        response = api_client.get('/api/articles/')
        assert response.data['results'][0]['isSaved'] is False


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
