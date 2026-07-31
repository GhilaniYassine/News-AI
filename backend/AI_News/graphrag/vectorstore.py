"""Persistent ChromaDB client - three collections (articles, entities,
communities), file-backed under settings.GRAPHRAG_CHROMA_PATH so embeddings
survive process restarts without running a separate vector-DB server.

The embedding function is intentionally NOT hardcoded here - it's supplied by
the caller (graphrag.llm_client, which knows whether to use Gemini's live
embedding API or Chroma's built-in offline default) so this module stays a
thin, provider-agnostic accessor.
"""
import chromadb
from django.conf import settings

ARTICLES_COLLECTION = 'articles'
ENTITIES_COLLECTION = 'entities'
COMMUNITIES_COLLECTION = 'communities'

# Keyed by path rather than a single cached instance, so tests can point
# settings.GRAPHRAG_CHROMA_PATH at a throwaway tmp_path and get an isolated
# client instead of silently reusing whatever path first initialized the
# client in this process.
_clients = {}


def get_client():
    path = settings.GRAPHRAG_CHROMA_PATH
    if path not in _clients:
        _clients[path] = chromadb.PersistentClient(path=path)
    return _clients[path]


def get_collection(name, embedding_function=None):
    kwargs = {'name': name}
    if embedding_function is not None:
        kwargs['embedding_function'] = embedding_function
    return get_client().get_or_create_collection(**kwargs)
