from unittest.mock import patch

import pytest
from rest_framework.test import APIClient

from news.models import Article, Category, Feed

from . import llm
from .views import context_articles, relevant_articles


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def feed():
    return Feed.objects.create(name='Test Feed', url='https://example.com/feed.xml', category=Category.TECH)


@pytest.fixture(autouse=True)
def mock_llm_provider(settings, tmp_path):
    settings.LLM_PROVIDER = 'mock'
    # ChatView now also calls into graphrag's retrieval, which touches
    # ChromaDB (see context_articles in views.py) - point it at a throwaway
    # tmp_path instead of the real GRAPHRAG_CHROMA_PATH, so these tests don't
    # read/write the developer's actual local vector store as a side effect.
    settings.GRAPHRAG_CHROMA_PATH = str(tmp_path / 'chroma')


class TestExtractiveSummary:
    def test_returns_first_two_sentences(self):
        text = 'First sentence. Second sentence. Third sentence that should be cut.'
        assert llm.summarize(text) == 'First sentence. Second sentence.'

    def test_empty_input_returns_empty_string(self):
        assert llm.summarize('') == ''
        assert llm.summarize(None) == ''


@pytest.mark.django_db
class TestMockChat:
    def test_tech_summary_falls_back_to_canned_when_no_articles(self):
        response = llm.chat('summarize tech for me')
        assert 'AI chips surge' in response

    def test_tech_summary_uses_live_articles_when_available(self, feed):
        Article.objects.create(
            feed=feed, guid='g1', link='https://x.test/1', title='Real headline',
            source=feed.name, category=Category.TECH,
        )
        response = llm.chat('summarize tech for me')

        assert 'Real headline' in response
        assert 'You have 1 tech article' in response

    def test_default_fallback_for_unmatched_message(self):
        response = llm.chat('hello there')
        assert 'Tech, Finance, World' in response

    def test_default_fallback_lists_all_eight_categories(self):
        response = llm.chat('hello there')
        for category in Category:
            assert category.label in response

    def test_brief_mode_keyword(self):
        response = llm.chat('enable brief mode please')
        assert 'Brief mode activated' in response

    def test_culture_keyword_returns_digest(self, feed):
        culture_feed = Feed.objects.create(name='Culture Feed', url='https://x.test/c.xml', category=Category.CULTURE)
        Article.objects.create(
            feed=culture_feed, guid='c1', link='https://x.test/c1', title='Culture headline',
            source=culture_feed.name, category=Category.CULTURE,
        )
        response = llm.chat('culture news today')
        assert 'Culture headline' in response

    def test_science_keyword_falls_back_to_canned_when_no_articles(self):
        response = llm.chat('science discoveries this week')
        assert 'genomics' in response

    def test_summarize_today_pluralizes_single_article_correctly(self, feed):
        Article.objects.create(
            feed=feed, guid='g1', link='https://x.test/1', title='Solo article',
            source=feed.name, category=Category.TECH,
        )
        response = llm.chat('summarize today for me')
        assert '1 article' in response
        assert '1 articles' not in response

    def test_summarize_today_pluralizes_multiple_articles_correctly(self, feed):
        Article.objects.create(
            feed=feed, guid='g1', link='https://x.test/1', title='First',
            source=feed.name, category=Category.TECH,
        )
        Article.objects.create(
            feed=feed, guid='g2', link='https://x.test/2', title='Second',
            source=feed.name, category=Category.TECH,
        )
        response = llm.chat('summarize today for me')
        assert '2 articles' in response


@pytest.mark.django_db
class TestRelevantArticles:
    def test_filters_by_matched_category(self, feed):
        tech_article = Article.objects.create(
            feed=feed, guid='g1', link='https://x.test/1', title='Tech piece',
            source=feed.name, category=Category.TECH,
        )
        sports_feed = Feed.objects.create(name='Sports Feed', url='https://example.com/sports.xml', category=Category.SPORTS)
        Article.objects.create(
            feed=sports_feed, guid='g2', link='https://x.test/2', title='Sports piece',
            source=sports_feed.name, category=Category.SPORTS,
        )

        results = relevant_articles('tell me about tech news')

        assert results == [tech_article]

    def test_no_keyword_match_returns_recent_across_categories(self, feed):
        Article.objects.create(
            feed=feed, guid='g1', link='https://x.test/1', title='Some piece',
            source=feed.name, category=Category.TECH,
        )
        results = relevant_articles('hello')
        assert len(results) == 1


@pytest.mark.django_db
class TestContextArticles:
    def test_uses_graphrag_results_when_available(self, feed):
        graphrag_article = Article.objects.create(
            feed=feed, guid='g1', link='https://x.test/1', title='From the graph',
            source=feed.name, category=Category.TECH,
        )
        with patch('ai_agent.views.graphrag_retrieve', return_value=[graphrag_article]):
            results = context_articles('anything')

        assert results == [graphrag_article]

    def test_falls_back_to_keyword_search_when_graphrag_has_no_coverage(self, feed):
        keyword_article = Article.objects.create(
            feed=feed, guid='g1', link='https://x.test/1', title='Tech piece',
            source=feed.name, category=Category.TECH,
        )
        with patch('ai_agent.views.graphrag_retrieve', return_value=[]):
            results = context_articles('tell me about tech news')

        assert results == [keyword_article]

    def test_falls_back_to_keyword_search_if_graphrag_errors(self, feed):
        keyword_article = Article.objects.create(
            feed=feed, guid='g1', link='https://x.test/1', title='Tech piece',
            source=feed.name, category=Category.TECH,
        )
        with patch('ai_agent.views.graphrag_retrieve', side_effect=RuntimeError('chroma unavailable')):
            results = context_articles('tell me about tech news')

        assert results == [keyword_article]


@pytest.mark.django_db
class TestChatEndpoint:
    def test_returns_content_for_valid_message(self, api_client):
        response = api_client.post('/api/chat/', {'message': 'hello'}, format='json')

        assert response.status_code == 200
        assert 'content' in response.data

    def test_rejects_empty_message(self, api_client):
        response = api_client.post('/api/chat/', {'message': ''}, format='json')
        assert response.status_code == 400
