"""Per-article ingestion into the knowledge graph: extract entities/relations,
upsert them into Postgres (Entity/EntityRelation), and embed the article and
any touched entities into their ChromaDB collections."""
import re

from django.db.models import F

from .llm_client import extract_entities_and_relations, get_embedding_function
from .models import Entity, EntityRelation
from .vectorstore import ARTICLES_COLLECTION, ENTITIES_COLLECTION, get_collection


def _normalize(name):
    return re.sub(r'\s+', ' ', name).strip().lower()


def _upsert_entities(article, entities_data):
    entities_by_name = {}
    for entity_data in entities_data:
        name = (entity_data.get('name') or '').strip()
        normalized = _normalize(name)
        if not normalized:
            continue
        entity, _ = Entity.objects.get_or_create(
            normalized_name=normalized,
            defaults={'name': name, 'entity_type': entity_data.get('type', 'OTHER')},
        )
        entity.articles.add(article)
        entities_by_name[name] = entity
    return entities_by_name


def _upsert_relations(article, relations_data, entities_by_name):
    touched = []
    for relation_data in relations_data:
        source = entities_by_name.get(relation_data.get('source'))
        target = entities_by_name.get(relation_data.get('target'))
        relation_type = (relation_data.get('relation_type') or '').strip()
        if not source or not target or not relation_type or source == target:
            continue
        relation, created = EntityRelation.objects.get_or_create(
            source=source, target=target, relation_type=relation_type,
            defaults={'source_article': article},
        )
        if not created:
            # Update in place via F() rather than read-modify-write, since
            # multiple Celery workers ingesting different articles that both
            # extract this same relation could otherwise race on the read.
            EntityRelation.objects.filter(pk=relation.pk).update(weight=F('weight') + 1)
        touched.append(relation)
    return touched


def _article_document(article):
    return f'{article.title}\n\n{article.content or article.excerpt}'.strip()


def _embed_article(article):
    collection = get_collection(ARTICLES_COLLECTION, embedding_function=get_embedding_function())
    collection.upsert(
        ids=[str(article.id)],
        documents=[_article_document(article)],
        metadatas=[{
            'category': article.category,
            'published_at': article.published_at.isoformat() if article.published_at else '',
            'tags': ','.join(article.tags) if article.tags else '',
        }],
    )


def _embed_entities(entities):
    entities = list(entities)
    if not entities:
        return
    collection = get_collection(ENTITIES_COLLECTION, embedding_function=get_embedding_function())
    collection.upsert(
        ids=[str(entity.id) for entity in entities],
        documents=[entity.description or entity.name for entity in entities],
        metadatas=[{'name': entity.name, 'entity_type': entity.entity_type} for entity in entities],
    )


def ingest_article(article):
    """Extracts entities/relations from `article` via the configured LLM
    provider, upserts the graph, and embeds the article + touched entities.
    Returns the entities touched by this article."""
    entities_data, relations_data = extract_entities_and_relations(_article_document(article))

    entities_by_name = _upsert_entities(article, entities_data)
    _upsert_relations(article, relations_data, entities_by_name)

    _embed_article(article)
    _embed_entities(entities_by_name.values())

    return list(entities_by_name.values())
