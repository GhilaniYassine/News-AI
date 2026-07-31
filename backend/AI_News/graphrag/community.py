"""Community detection over the entity-relation graph: build a NetworkX
graph from EntityRelation rows, partition it with Louvain, summarize each
community via the configured LLM provider, and persist/embed the results.

Meant to run periodically (e.g. a scheduled `build_communities` management
command after daily ingestion), not per-article - community structure only
makes sense over the accumulated graph, not a single new node."""
import community as community_louvain
import networkx as nx

from news.models import Article

from .llm_client import get_embedding_function, summarize_community
from .models import Community, CommunityMembership, Entity, EntityRelation
from .vectorstore import COMMUNITIES_COLLECTION, get_collection

SAMPLE_ARTICLES_PER_COMMUNITY = 5
# A "community" of a single, disconnected entity isn't a meaningful
# cluster - skip generating a summary for every isolated node.
MIN_COMMUNITY_SIZE = 2


def _build_graph():
    graph = nx.Graph()
    graph.add_nodes_from(Entity.objects.values_list('id', flat=True))
    for relation in EntityRelation.objects.values('source_id', 'target_id', 'weight'):
        source, target, weight = relation['source_id'], relation['target_id'], relation['weight']
        if graph.has_edge(source, target):
            # Both (A,B) and (B,A) can exist as separate EntityRelation rows
            # (different relation_type values, or extracted in a different
            # article's sentence order) - collapsing to one undirected edge
            # for community detection, weights summed rather than overwritten,
            # since both extractions are real evidence these entities relate.
            graph[source][target]['weight'] += weight
        else:
            graph.add_edge(source, target, weight=weight)
    return graph


def detect_communities():
    """Runs Louvain community detection over the full entity graph, returning
    {entity_id: community_index}. Read-only - does not touch the database."""
    graph = _build_graph()
    if graph.number_of_edges() == 0:
        return {}
    return community_louvain.best_partition(graph, weight='weight')


def build_communities():
    """Fully rebuilds Community/CommunityMembership from the current graph
    (Louvain's community indices aren't stable identifiers across runs, so
    this recomputes from scratch each time rather than incrementally
    patching) and (re)generates + embeds each community's summary. Returns
    the number of communities created."""
    partition = detect_communities()
    if not partition:
        return 0

    groups = {}
    for entity_id, community_index in partition.items():
        groups.setdefault(community_index, []).append(entity_id)

    Community.objects.all().delete()

    collection = get_collection(COMMUNITIES_COLLECTION, embedding_function=get_embedding_function())
    created = 0
    for entity_ids in groups.values():
        if len(entity_ids) < MIN_COMMUNITY_SIZE:
            continue

        entities = list(Entity.objects.filter(id__in=entity_ids))
        sample_titles = list(
            Article.objects.filter(entities__in=entities).distinct()
            .order_by('-published_at').values_list('title', flat=True)[:SAMPLE_ARTICLES_PER_COMMUNITY]
        )
        summary = summarize_community([entity.name for entity in entities], sample_titles)

        community = Community.objects.create(summary=summary)
        CommunityMembership.objects.bulk_create(
            [CommunityMembership(community=community, entity=entity) for entity in entities],
        )
        collection.upsert(ids=[str(community.id)], documents=[summary], metadatas=[{'entity_count': len(entities)}])
        created += 1

    return created
