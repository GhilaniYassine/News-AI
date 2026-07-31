from unittest.mock import MagicMock, patch

import pytest
from django.core.management import call_command
from django.db import IntegrityError

from news.models import Article, Category, Feed

from . import llm_client
from .community import build_communities, detect_communities
from .ingest import ingest_article
from .models import Community, CommunityMembership, Entity, EntityRelation
from .retriever import related_to_article, retrieve
from .tasks import build_article_graph
from .vectorstore import ARTICLES_COLLECTION, get_collection


@pytest.fixture
def feed():
    return Feed.objects.create(name='Test Feed', url='https://example.com/feed.xml', category=Category.TECH)


@pytest.fixture
def article(feed):
    # Lowercase title/excerpt - the mock entity-extraction heuristic in
    # TestIngestArticle treats capitalized phrases as candidate entities, so
    # a title like "Test Article" would silently inject a phantom "Test"
    # entity into every test that doesn't override it.
    return Article.objects.create(
        feed=feed, guid='g1', link='https://x.test/g1', title='an article for testing',
        source=feed.name, category=Category.TECH, excerpt='an excerpt with no proper nouns.',
    )


@pytest.mark.django_db
class TestEntity:
    def test_creates_entity_and_links_articles(self, article):
        entity = Entity.objects.create(normalized_name='openai', name='OpenAI')
        entity.articles.add(article)

        assert entity.articles.count() == 1
        assert article.entities.first() == entity

    def test_normalized_name_is_unique(self):
        Entity.objects.create(normalized_name='openai', name='OpenAI')
        with pytest.raises(IntegrityError):
            Entity.objects.create(normalized_name='openai', name='OpenAI Inc.')


@pytest.mark.django_db
class TestEntityRelation:
    def test_creates_relation_between_entities(self, article):
        source = Entity.objects.create(normalized_name='openai', name='OpenAI')
        target = Entity.objects.create(normalized_name='microsoft', name='Microsoft')

        relation = EntityRelation.objects.create(
            source=source, target=target, relation_type='partnered with', source_article=article,
        )

        assert relation.weight == 1
        assert str(relation) == 'OpenAI -[partnered with]-> Microsoft'

    def test_same_triple_cannot_be_duplicated(self, article):
        # Re-extracting the same relation from a different article should
        # increment `weight` on the existing row (ingestion's job), not
        # create a second identical row - this constraint is what makes that
        # get-or-create-then-increment pattern safe.
        source = Entity.objects.create(normalized_name='openai', name='OpenAI')
        target = Entity.objects.create(normalized_name='microsoft', name='Microsoft')
        EntityRelation.objects.create(source=source, target=target, relation_type='partnered with')

        with pytest.raises(IntegrityError):
            EntityRelation.objects.create(source=source, target=target, relation_type='partnered with')


@pytest.mark.django_db
class TestCommunity:
    def test_groups_entities_via_membership(self):
        community = Community.objects.create(summary='AI industry players')
        openai = Entity.objects.create(normalized_name='openai', name='OpenAI')
        anthropic = Entity.objects.create(normalized_name='anthropic', name='Anthropic')
        CommunityMembership.objects.create(community=community, entity=openai)
        CommunityMembership.objects.create(community=community, entity=anthropic)

        assert community.entities.count() == 2
        assert community in openai.communities.all()

    def test_same_entity_cannot_join_a_community_twice(self):
        community = Community.objects.create()
        entity = Entity.objects.create(normalized_name='openai', name='OpenAI')
        CommunityMembership.objects.create(community=community, entity=entity)

        with pytest.raises(IntegrityError):
            CommunityMembership.objects.create(community=community, entity=entity)


class TestVectorStore:
    def test_get_collection_returns_named_collection(self, settings, tmp_path):
        # Point at a throwaway tmp_path rather than the real
        # GRAPHRAG_CHROMA_PATH, and don't call .add()/.query() - either would
        # trigger downloading the ~80MB default embedding model on a cold
        # cache, which is unnecessary just to prove collection access works.
        settings.GRAPHRAG_CHROMA_PATH = str(tmp_path / 'chroma')

        collection = get_collection('articles')

        assert collection.name == 'articles'


@pytest.fixture(autouse=True)
def mock_graphrag_provider(settings):
    settings.GRAPHRAG_LLM_PROVIDER = 'mock'
    # _gemini_configured is a module-level flag (mirrors _configure_gemini's
    # "only call genai.configure() once per process" behavior) - reset it so
    # each test's genai.configure() assertions don't depend on whether some
    # earlier test already flipped it.
    llm_client._gemini_configured = False


class TestExtractEntitiesAndRelationsMock:
    def test_extracts_capitalized_phrases_as_entities(self):
        text = 'OpenAI announced a new partnership with Microsoft today. The deal expands Microsoft Azure access.'

        entities, relations = llm_client.extract_entities_and_relations(text)

        names = {entity['name'] for entity in entities}
        assert 'OpenAI' in names
        assert 'Microsoft' in names
        assert all(entity['type'] == 'OTHER' for entity in entities)

    def test_does_not_treat_sentence_initial_common_words_as_entities(self):
        text = 'The company grew quickly. It expanded into new markets.'

        entities, _ = llm_client.extract_entities_and_relations(text)

        names = {entity['name'] for entity in entities}
        assert 'The' not in names
        assert 'It' not in names

    def test_relates_entities_that_co_occur_in_a_sentence(self):
        text = 'OpenAI partnered with Microsoft on the new initiative.'

        _, relations = llm_client.extract_entities_and_relations(text)

        assert {'source': 'OpenAI', 'target': 'Microsoft', 'relation_type': 'mentioned with'} in relations

    def test_empty_text_returns_no_entities_or_relations(self):
        entities, relations = llm_client.extract_entities_and_relations('')
        assert entities == []
        assert relations == []


class TestExtractEntitiesAndRelationsGemini:
    def test_dispatches_to_gemini_and_parses_json_response(self, settings):
        settings.GRAPHRAG_LLM_PROVIDER = 'gemini'
        fake_response = MagicMock()
        fake_response.text = (
            '{"entities": [{"name": "OpenAI", "type": "ORGANIZATION"}], '
            '"relations": [{"source": "OpenAI", "target": "Microsoft", "relation_type": "partnered with"}]}'
        )
        with patch.object(llm_client.genai, 'configure') as mock_configure, \
                patch.object(llm_client.genai, 'GenerativeModel') as mock_model_cls:
            mock_model_cls.return_value.generate_content.return_value = fake_response

            entities, relations = llm_client.extract_entities_and_relations('Some article text.')

        mock_configure.assert_called_once()
        assert entities == [{'name': 'OpenAI', 'type': 'ORGANIZATION'}]
        assert relations == [{'source': 'OpenAI', 'target': 'Microsoft', 'relation_type': 'partnered with'}]


class TestSummarizeCommunity:
    def test_mock_summary_mentions_entities_and_article_count(self):
        summary = llm_client.summarize_community(['OpenAI', 'Microsoft'], ['Headline one', 'Headline two'])

        assert 'OpenAI' in summary
        assert 'Microsoft' in summary
        assert '2 article' in summary

    def test_gemini_summary_calls_generate_content(self, settings):
        settings.GRAPHRAG_LLM_PROVIDER = 'gemini'
        fake_response = MagicMock()
        fake_response.text = ' A cluster about AI industry partnerships. '
        with patch.object(llm_client.genai, 'configure'), \
                patch.object(llm_client.genai, 'GenerativeModel') as mock_model_cls:
            mock_model_cls.return_value.generate_content.return_value = fake_response

            summary = llm_client.summarize_community(['OpenAI'], ['A headline'])

        assert summary == 'A cluster about AI industry partnerships.'


class TestEmbeddingFunction:
    def test_mock_mode_returns_none(self):
        assert llm_client.get_embedding_function() is None

    def test_gemini_mode_returns_callable_embedding_function(self, settings):
        settings.GRAPHRAG_LLM_PROVIDER = 'gemini'

        embedding_function = llm_client.get_embedding_function()

        assert isinstance(embedding_function, llm_client.GeminiEmbeddingFunction)

    def test_gemini_embedding_function_calls_embed_content_per_document(self, settings):
        settings.GRAPHRAG_LLM_PROVIDER = 'gemini'
        embedding_function = llm_client.GeminiEmbeddingFunction()
        with patch.object(llm_client.genai, 'configure'), \
                patch.object(llm_client.genai, 'embed_content') as mock_embed:
            mock_embed.return_value = {'embedding': [0.1, 0.2, 0.3]}

            result = embedding_function(['doc one', 'doc two'])

        assert result == [[0.1, 0.2, 0.3], [0.1, 0.2, 0.3]]
        assert mock_embed.call_count == 2


@pytest.mark.django_db
class TestIngestArticle:
    # get_collection is mocked throughout this class - real Chroma
    # .add()/.upsert() calls would trigger the ~80MB default-embedding-model
    # download on a cold cache; that path is covered by TestVectorStore
    # instead, so these tests stay focused on the graph side of ingestion.
    def test_creates_entities_and_relations_from_article_text(self, article):
        article.content = 'OpenAI partnered with Microsoft on a new initiative.'
        article.save()

        with patch('graphrag.ingest.get_collection'):
            entities = ingest_article(article)

        names = {entity.name for entity in entities}
        assert names == {'OpenAI', 'Microsoft'}
        assert EntityRelation.objects.filter(
            source__normalized_name='openai', target__normalized_name='microsoft', relation_type='mentioned with',
        ).exists()

    def test_links_touched_entities_to_the_article(self, article):
        article.content = 'OpenAI released a new model today.'
        article.save()

        with patch('graphrag.ingest.get_collection'):
            ingest_article(article)

        entity = Entity.objects.get(normalized_name='openai')
        assert article in entity.articles.all()

    def test_reingesting_the_same_relation_increments_weight_not_duplicates(self, feed):
        article1 = Article.objects.create(
            feed=feed, guid='g1', link='https://x.test/g1', title='T1', source=feed.name,
            category=Category.TECH, content='OpenAI partnered with Microsoft.',
        )
        article2 = Article.objects.create(
            feed=feed, guid='g2', link='https://x.test/g2', title='T2', source=feed.name,
            category=Category.TECH, content='OpenAI partnered with Microsoft again.',
        )

        with patch('graphrag.ingest.get_collection'):
            ingest_article(article1)
            ingest_article(article2)

        relations = EntityRelation.objects.filter(
            source__normalized_name='openai', target__normalized_name='microsoft', relation_type='mentioned with',
        )
        assert relations.count() == 1
        assert relations.first().weight == 2

    def test_embeds_the_article_into_the_articles_collection(self, article):
        article.content = 'OpenAI released a new model today.'
        article.save()
        mock_articles_collection = MagicMock()
        mock_entities_collection = MagicMock()

        def fake_get_collection(name, **kwargs):
            return mock_articles_collection if name == ARTICLES_COLLECTION else mock_entities_collection

        with patch('graphrag.ingest.get_collection', side_effect=fake_get_collection):
            ingest_article(article)

        mock_articles_collection.upsert.assert_called_once()
        upsert_kwargs = mock_articles_collection.upsert.call_args.kwargs
        assert upsert_kwargs['ids'] == [str(article.id)]

    def test_article_with_no_extractable_entities_is_a_no_op_not_an_error(self, article):
        article.content = 'the cat sat on the mat and then it slept.'
        article.save()

        with patch('graphrag.ingest.get_collection'):
            entities = ingest_article(article)

        assert entities == []


@pytest.mark.django_db
class TestBuildArticleGraphTask:
    def test_ingests_the_article(self, article):
        article.content = 'OpenAI released a new model today.'
        article.save()

        with patch('graphrag.ingest.get_collection'):
            build_article_graph(article.id)

        assert Entity.objects.filter(normalized_name='openai').exists()

    def test_missing_article_is_a_no_op(self):
        build_article_graph(999999)  # should not raise


@pytest.mark.django_db
class TestDetectCommunities:
    def test_groups_connected_entities_and_separates_disjoint_clusters(self):
        a = Entity.objects.create(normalized_name='a', name='A')
        b = Entity.objects.create(normalized_name='b', name='B')
        c = Entity.objects.create(normalized_name='c', name='C')
        d = Entity.objects.create(normalized_name='d', name='D')
        EntityRelation.objects.create(source=a, target=b, relation_type='mentioned with')
        EntityRelation.objects.create(source=c, target=d, relation_type='mentioned with')

        partition = detect_communities()

        assert partition[a.id] == partition[b.id]
        assert partition[c.id] == partition[d.id]
        assert partition[a.id] != partition[c.id]

    def test_returns_empty_when_no_relations_exist(self):
        Entity.objects.create(normalized_name='a', name='A')

        assert detect_communities() == {}


@pytest.mark.django_db
class TestBuildCommunities:
    def test_creates_community_with_membership_and_summary(self, feed):
        openai = Entity.objects.create(normalized_name='openai', name='OpenAI')
        microsoft = Entity.objects.create(normalized_name='microsoft', name='Microsoft')
        article = Article.objects.create(
            feed=feed, guid='g1', link='https://x.test/g1', title='a headline',
            source=feed.name, category=Category.TECH,
        )
        openai.articles.add(article)
        microsoft.articles.add(article)
        EntityRelation.objects.create(source=openai, target=microsoft, relation_type='partnered with')
        mock_collection = MagicMock()

        with patch('graphrag.community.get_collection', return_value=mock_collection):
            created = build_communities()

        assert created == 1
        community = Community.objects.get()
        assert community.entities.count() == 2
        assert 'OpenAI' in community.summary
        mock_collection.upsert.assert_called_once()

    def test_excludes_isolated_entities_with_no_relations(self):
        a = Entity.objects.create(normalized_name='a', name='A')
        b = Entity.objects.create(normalized_name='b', name='B')
        Entity.objects.create(normalized_name='isolated', name='Isolated')
        EntityRelation.objects.create(source=a, target=b, relation_type='mentioned with')

        with patch('graphrag.community.get_collection'):
            build_communities()

        assert Community.objects.count() == 1
        assert Community.objects.get().entities.count() == 2

    def test_rerunning_replaces_rather_than_duplicates_communities(self):
        a = Entity.objects.create(normalized_name='a', name='A')
        b = Entity.objects.create(normalized_name='b', name='B')
        EntityRelation.objects.create(source=a, target=b, relation_type='mentioned with')

        with patch('graphrag.community.get_collection'):
            build_communities()
            build_communities()

        assert Community.objects.count() == 1

    def test_no_relations_creates_no_communities(self):
        assert build_communities() == 0
        assert Community.objects.count() == 0


@pytest.mark.django_db
class TestBuildCommunitiesCommand:
    def test_runs_end_to_end(self):
        a = Entity.objects.create(normalized_name='a', name='A')
        b = Entity.objects.create(normalized_name='b', name='B')
        EntityRelation.objects.create(source=a, target=b, relation_type='mentioned with')

        with patch('graphrag.community.get_collection'):
            call_command('build_communities')

        assert Community.objects.count() == 1


def _fake_get_collection(articles_collection, entities_collection):
    def fake(name, **kwargs):
        return articles_collection if name == ARTICLES_COLLECTION else entities_collection
    return fake


@pytest.mark.django_db
class TestRetrieve:
    # get_collection is mocked throughout - see TestIngestArticle's note on
    # why real Chroma calls are avoided in unit tests; the real end-to-end
    # path is exercised by the #69 backfill/smoke-test pass instead.
    def test_empty_query_returns_no_articles(self):
        assert retrieve('') == []
        assert retrieve('   ') == []

    def test_returns_direct_vector_matches_in_order(self, feed):
        article1 = Article.objects.create(
            feed=feed, guid='g1', link='https://x.test/1', title='T1', source=feed.name, category=Category.TECH,
        )
        article2 = Article.objects.create(
            feed=feed, guid='g2', link='https://x.test/2', title='T2', source=feed.name, category=Category.TECH,
        )
        articles_collection = MagicMock()
        articles_collection.count.return_value = 2
        articles_collection.query.return_value = {'ids': [[str(article1.id), str(article2.id)]]}
        entities_collection = MagicMock()
        entities_collection.count.return_value = 0

        with patch('graphrag.retriever.get_collection', side_effect=_fake_get_collection(articles_collection, entities_collection)):
            results = retrieve('some query')

        assert results == [article1, article2]

    def test_expands_via_graph_from_matched_entities(self, feed):
        # article_direct only shows up via the direct vector match; article_graph
        # has no direct match but is linked to the entity the query matched.
        article_direct = Article.objects.create(
            feed=feed, guid='g1', link='https://x.test/1', title='Direct', source=feed.name, category=Category.TECH,
        )
        article_graph = Article.objects.create(
            feed=feed, guid='g2', link='https://x.test/2', title='Graph', source=feed.name, category=Category.TECH,
        )
        entity = Entity.objects.create(normalized_name='openai', name='OpenAI')
        entity.articles.add(article_graph)
        articles_collection = MagicMock()
        articles_collection.count.return_value = 1
        articles_collection.query.return_value = {'ids': [[str(article_direct.id)]]}
        entities_collection = MagicMock()
        entities_collection.count.return_value = 1
        entities_collection.query.return_value = {'ids': [[str(entity.id)]]}

        with patch('graphrag.retriever.get_collection', side_effect=_fake_get_collection(articles_collection, entities_collection)):
            results = retrieve('some query')

        assert results == [article_direct, article_graph]

    def test_no_coverage_returns_empty(self):
        empty_collection = MagicMock()
        empty_collection.count.return_value = 0

        with patch('graphrag.retriever.get_collection', return_value=empty_collection):
            assert retrieve('some query') == []

    def test_respects_limit(self, feed):
        articles = [
            Article.objects.create(
                feed=feed, guid=f'g{i}', link=f'https://x.test/{i}', title=f'T{i}',
                source=feed.name, category=Category.TECH,
            )
            for i in range(5)
        ]
        articles_collection = MagicMock()
        articles_collection.count.return_value = 5
        articles_collection.query.return_value = {'ids': [[str(a.id) for a in articles]]}
        entities_collection = MagicMock()
        entities_collection.count.return_value = 0

        with patch('graphrag.retriever.get_collection', side_effect=_fake_get_collection(articles_collection, entities_collection)):
            results = retrieve('query', limit=2)

        assert len(results) == 2


@pytest.mark.django_db
class TestRelatedToArticle:
    def test_article_with_no_entities_returns_empty(self, article):
        assert related_to_article(article) == []

    def test_excludes_the_source_article_itself(self, feed):
        source = Article.objects.create(
            feed=feed, guid='g0', link='https://x.test/0', title='Source', source=feed.name, category=Category.TECH,
        )
        entity = Entity.objects.create(normalized_name='a', name='A')
        entity.articles.add(source)

        assert related_to_article(source) == []

    def test_ranks_by_shared_entity_count(self, feed):
        source = Article.objects.create(
            feed=feed, guid='g0', link='https://x.test/0', title='Source', source=feed.name, category=Category.TECH,
        )
        strong_match = Article.objects.create(
            feed=feed, guid='g1', link='https://x.test/1', title='Strong', source=feed.name, category=Category.TECH,
        )
        weak_match = Article.objects.create(
            feed=feed, guid='g2', link='https://x.test/2', title='Weak', source=feed.name, category=Category.TECH,
        )
        entity_a = Entity.objects.create(normalized_name='a', name='A')
        entity_b = Entity.objects.create(normalized_name='b', name='B')
        entity_a.articles.add(source, strong_match, weak_match)
        entity_b.articles.add(source, strong_match)

        results = related_to_article(source, limit=5)

        assert results[0] == strong_match
        assert weak_match in results
        assert source not in results

    def test_falls_back_to_graph_expansion_when_direct_matches_are_scarce(self, feed):
        source = Article.objects.create(
            feed=feed, guid='g0', link='https://x.test/0', title='Source', source=feed.name, category=Category.TECH,
        )
        expanded_match = Article.objects.create(
            feed=feed, guid='g1', link='https://x.test/1', title='Expanded', source=feed.name, category=Category.TECH,
        )
        entity_a = Entity.objects.create(normalized_name='a', name='A')
        entity_b = Entity.objects.create(normalized_name='b', name='B')
        entity_a.articles.add(source)
        entity_b.articles.add(expanded_match)
        EntityRelation.objects.create(source=entity_a, target=entity_b, relation_type='mentioned with')

        results = related_to_article(source, limit=5)

        assert expanded_match in results
