"""Gemini/mock provider abstraction for the graphrag app - mirrors
ai_agent/llm.py's existing mock-vs-live pattern, but for the three things the
knowledge-graph pipeline needs: entity/relation extraction, community
summarization, and embeddings.

Whichever mode is active is controlled entirely by settings.GRAPHRAG_LLM_PROVIDER
(auto-resolved from GEMINI_API_KEY, see settings.py) - nothing in this module
should be called directly against the network in tests; mock the
`google.generativeai` calls the same way news/tests.py mocks feedparser.
"""
import re

import google.generativeai as genai
from django.conf import settings

GEMINI_TEXT_MODEL = 'gemini-1.5-flash'
GEMINI_EMBEDDING_MODEL = 'models/text-embedding-004'

ENTITY_EXTRACTION_PROMPT = """Extract the key named entities (people, organizations, locations, notable topics, or events) and the relationships between them from this news article. Respond with ONLY valid JSON in exactly this shape, no markdown fences, no commentary:

{{"entities": [{{"name": "...", "type": "PERSON|ORGANIZATION|LOCATION|TOPIC|EVENT|OTHER"}}], "relations": [{{"source": "...", "target": "...", "relation_type": "short verb phrase"}}]}}

Only include relations where both "source" and "target" also appear in "entities". Keep "entities" to at most 10 items, most important first.

Article:
{text}
"""

COMMUNITY_SUMMARY_PROMPT = """These entities were grouped together because they're closely connected in a knowledge graph built from news articles: {entities}.

Sample article headlines mentioning them:
{articles}

Write a single concise sentence (no preamble) describing what this cluster of entities is about.
"""

_gemini_configured = False


def _configure_gemini():
    global _gemini_configured
    if not _gemini_configured:
        genai.configure(api_key=settings.GEMINI_API_KEY)
        _gemini_configured = True


def extract_entities_and_relations(text):
    """Returns (entities, relations):
    entities:  [{"name": str, "type": str}, ...]
    relations: [{"source": str, "target": str, "relation_type": str}, ...]
    """
    if settings.GRAPHRAG_LLM_PROVIDER == 'gemini':
        return _extract_gemini(text)
    return _extract_mock(text)


def _extract_gemini(text):
    import json

    _configure_gemini()
    model = genai.GenerativeModel(GEMINI_TEXT_MODEL)
    prompt = ENTITY_EXTRACTION_PROMPT.format(text=text[:6000])
    response = model.generate_content(prompt, generation_config={'response_mime_type': 'application/json'})
    data = json.loads(response.text)
    return data.get('entities', []), data.get('relations', [])


_CAPITALIZED_PHRASE_RE = re.compile(r'\b([A-Z][a-zA-Z]*(?:\s+[A-Z][a-zA-Z]*){0,3})\b')
# Common sentence-initial words that only look like proper nouns because
# they're capitalized at the start of a sentence, not because they're a
# real entity - without filtering these, nearly every sentence contributes
# a bogus "entity".
_SENTENCE_START_STOPWORDS = {
    'The', 'A', 'An', 'This', 'That', 'These', 'Those', 'It', 'They', 'He', 'She',
    'We', 'I', 'In', 'On', 'At', 'For', 'With', 'After', 'Before', 'When', 'While',
    'As', 'But', 'And', 'Or', 'If', 'Its', 'His', 'Her', 'Their', 'Some', 'Many', 'There',
}


def _extract_mock(text):
    """Deterministic, no-network heuristic standing in for real NER: treat
    runs of capitalized words as candidate entities, and any two entities
    that co-occur in the same sentence as a generic relation. Good enough to
    exercise the full ingestion/graph/retrieval pipeline end-to-end without
    an LLM - not a substitute for real entity extraction."""
    sentences = [s.strip() for s in re.split(r'(?<=[.!?])\s+', text) if s.strip()]
    entity_names = []
    seen = set()
    relations = []

    for sentence in sentences:
        candidates = [m.group(1) for m in _CAPITALIZED_PHRASE_RE.finditer(sentence)]
        sentence_entities = [name for name in candidates if name not in _SENTENCE_START_STOPWORDS and len(name) > 2]
        for name in sentence_entities:
            if name not in seen:
                seen.add(name)
                entity_names.append(name)
        for source, target in zip(sentence_entities, sentence_entities[1:]):
            if source != target:
                relations.append({'source': source, 'target': target, 'relation_type': 'mentioned with'})

    entities = [{'name': name, 'type': 'OTHER'} for name in entity_names]
    return entities, relations


def summarize_community(entity_names, sample_article_titles):
    if settings.GRAPHRAG_LLM_PROVIDER == 'gemini':
        return _summarize_community_gemini(entity_names, sample_article_titles)
    return _summarize_community_mock(entity_names, sample_article_titles)


def _summarize_community_mock(entity_names, sample_article_titles):
    names = ', '.join(entity_names[:5])
    headline_sample = '; '.join(sample_article_titles[:3])
    return f'This community centers on {names}, appearing together across {len(sample_article_titles)} article(s)' + (
        f', including: {headline_sample}.' if headline_sample else '.'
    )


def _summarize_community_gemini(entity_names, sample_article_titles):
    _configure_gemini()
    model = genai.GenerativeModel(GEMINI_TEXT_MODEL)
    prompt = COMMUNITY_SUMMARY_PROMPT.format(
        entities=', '.join(entity_names),
        articles='\n'.join(f'- {title}' for title in sample_article_titles) or '(no sample articles)',
    )
    response = model.generate_content(prompt)
    return response.text.strip()


class GeminiEmbeddingFunction:
    """Conforms to Chroma's EmbeddingFunction protocol: a callable taking a
    list of documents and returning a list of embedding vectors."""

    def __call__(self, input):
        _configure_gemini()
        return [
            genai.embed_content(model=GEMINI_EMBEDDING_MODEL, content=document)['embedding']
            for document in input
        ]

    def name(self):
        return 'gemini-text-embedding-004'


def get_embedding_function():
    """Returns None in mock mode - callers pass that straight through to
    Chroma's get_or_create_collection(), which then falls back to its own
    built-in default embedding function (all-MiniLM-L6-v2 ONNX - no API key,
    no network, real semantic embeddings) rather than needing a second mock
    implementation here."""
    if settings.GRAPHRAG_LLM_PROVIDER == 'gemini':
        return GeminiEmbeddingFunction()
    return None
