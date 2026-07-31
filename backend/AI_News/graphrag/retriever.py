"""Hybrid vector + graph retrieval: combines direct semantic similarity
search over article embeddings with a graph-expansion step that pulls in
articles connected via shared entities/relationships, even when their raw
text isn't a close textual match to the query - the actual "graph" half of
GraphRAG, on top of what plain vector-only RAG would find."""
from django.db.models import Count, Q

from news.models import Article

from .llm_client import get_embedding_function
from .models import EntityRelation
from .vectorstore import ARTICLES_COLLECTION, ENTITIES_COLLECTION, get_collection

DIRECT_VECTOR_RESULTS = 8
ENTITY_MATCH_RESULTS = 5
GRAPH_EXPANSION_HOPS = 2
GRAPH_EXPANSION_ARTICLES_PER_ENTITY = 5


def _query_ids(collection_name, query, n_results):
    collection = get_collection(collection_name, embedding_function=get_embedding_function())
    count = collection.count()
    if count == 0:
        return []
    result = collection.query(query_texts=[query], n_results=min(n_results, count))
    return [int(item_id) for item_id in result.get('ids', [[]])[0]]


def _expand_via_graph(entity_ids, hops=GRAPH_EXPANSION_HOPS):
    """Returns the set of entity ids reachable from `entity_ids` within
    `hops` steps along EntityRelation edges - undirected for this purpose
    (a relation extracted as A->B still means the two are connected)."""
    visited = set(entity_ids)
    frontier = set(entity_ids)
    for _ in range(hops):
        if not frontier:
            break
        relations = EntityRelation.objects.filter(
            Q(source_id__in=frontier) | Q(target_id__in=frontier),
        ).values_list('source_id', 'target_id')
        next_frontier = set()
        for source_id, target_id in relations:
            for node_id in (source_id, target_id):
                if node_id not in visited:
                    visited.add(node_id)
                    next_frontier.add(node_id)
        frontier = next_frontier
    return visited


def _articles_for_entities(entity_ids, limit_per_entity=GRAPH_EXPANSION_ARTICLES_PER_ENTITY):
    if not entity_ids:
        return []
    return list(
        Article.objects.filter(entities__id__in=entity_ids).distinct()
        .order_by('-published_at').values_list('id', flat=True)[:limit_per_entity * len(entity_ids)],
    )


def retrieve(query, limit=5):
    """Returns up to `limit` Article objects most relevant to `query`,
    ranking direct vector matches first and filling remaining slots with
    graph-expanded results, deduped. Returns [] if the query is empty or the
    graph/vector store has no coverage yet (e.g. before a backfill - see the
    caller in ai_agent/views.py for the keyword-search fallback)."""
    if not query or not query.strip():
        return []

    direct_ids = _query_ids(ARTICLES_COLLECTION, query, DIRECT_VECTOR_RESULTS)
    matched_entity_ids = _query_ids(ENTITIES_COLLECTION, query, ENTITY_MATCH_RESULTS)
    expanded_entity_ids = _expand_via_graph(matched_entity_ids)
    graph_article_ids = _articles_for_entities(expanded_entity_ids)

    ordered_ids = []
    seen = set()
    for article_id in [*direct_ids, *graph_article_ids]:
        if article_id not in seen:
            seen.add(article_id)
            ordered_ids.append(article_id)

    if not ordered_ids:
        return []

    articles_by_id = {article.id: article for article in Article.objects.filter(id__in=ordered_ids)}
    return [articles_by_id[article_id] for article_id in ordered_ids if article_id in articles_by_id][:limit]


def related_to_article(article, limit=5):
    """Pure graph-based recommendation: articles connected to `article` via
    shared/related entities - no query text needed, and no ChromaDB access
    (plain Postgres queries over Entity/EntityRelation), unlike `retrieve()`.
    Ranks direct entity overlap first (a stronger "these are about the same
    things" signal), then widens to one hop of graph expansion if that
    doesn't fill `limit`."""
    direct_entity_ids = list(article.entities.values_list('id', flat=True))
    if not direct_entity_ids:
        return []

    direct_matches = list(
        Article.objects.filter(entities__id__in=direct_entity_ids)
        .exclude(id=article.id)
        .annotate(shared_entity_count=Count('entities', filter=Q(entities__id__in=direct_entity_ids), distinct=True))
        .order_by('-shared_entity_count', '-published_at')[:limit],
    )
    if len(direct_matches) >= limit:
        return direct_matches

    expanded_entity_ids = _expand_via_graph(direct_entity_ids, hops=1) - set(direct_entity_ids)
    if not expanded_entity_ids:
        return direct_matches

    exclude_ids = {article.id, *(match.id for match in direct_matches)}
    remaining = limit - len(direct_matches)
    expanded_matches = list(
        Article.objects.filter(entities__id__in=expanded_entity_ids)
        .exclude(id__in=exclude_ids)
        .distinct().order_by('-published_at')[:remaining],
    )
    return direct_matches + expanded_matches
