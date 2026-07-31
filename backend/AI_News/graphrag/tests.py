import pytest
from django.db import IntegrityError

from news.models import Article, Category, Feed

from .models import Community, CommunityMembership, Entity, EntityRelation
from .vectorstore import get_collection


@pytest.fixture
def feed():
    return Feed.objects.create(name='Test Feed', url='https://example.com/feed.xml', category=Category.TECH)


@pytest.fixture
def article(feed):
    return Article.objects.create(
        feed=feed, guid='g1', link='https://x.test/g1', title='Test article',
        source=feed.name, category=Category.TECH, excerpt='An excerpt.',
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
