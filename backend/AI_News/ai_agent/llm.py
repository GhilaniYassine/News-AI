import logging
import re

from django.conf import settings

logger = logging.getLogger(__name__)

MOCK_SUMMARY_SENTENCES = 2
CHAT_MODEL = 'gpt-4o-mini'


def summarize(text):
    """Return a short summary of `text`, via the configured LLM or a mock fallback."""
    if settings.LLM_PROVIDER == 'openai':
        return _summarize_openai(text)
    logger.info('AI mock mode: using extractive summary fallback')
    return _extractive_summary(text)


def chat(message, context_articles=None):
    """Return a chat reply to `message`, optionally grounded in `context_articles`."""
    if settings.LLM_PROVIDER == 'openai':
        return _chat_openai(message, context_articles)
    logger.info('AI mock mode: using rule-based chat fallback')
    return _mock_chat(message)


def _extractive_summary(text, max_sentences=MOCK_SUMMARY_SENTENCES):
    text = (text or '').strip()
    if not text:
        return ''
    sentences = re.split(r'(?<=[.!?])\s+', text)
    return ' '.join(sentences[:max_sentences]).strip()


def _summarize_openai(text):
    text = (text or '').strip()
    if not text:
        return ''
    import openai
    client = openai.OpenAI(api_key=settings.OPENAI_API_KEY)
    response = client.chat.completions.create(
        model=CHAT_MODEL,
        messages=[
            {'role': 'system', 'content': 'Summarize the following news article in 2-3 concise sentences.'},
            {'role': 'user', 'content': text[:6000]},
        ],
        max_tokens=150,
    )
    return response.choices[0].message.content.strip()


def _chat_openai(message, context_articles):
    import openai
    client = openai.OpenAI(api_key=settings.OPENAI_API_KEY)
    context_text = '\n'.join(
        f'- {a.title}: {a.summary or a.excerpt}' for a in (context_articles or [])
    )
    system = (
        'You are Vantage AI, a helpful news assistant for the Vantage News app. '
        'Answer using the provided headlines as context when relevant, and say so '
        "when you don't have enough context to answer."
    )
    user_content = message if not context_text else (
        f'Context headlines:\n{context_text}\n\nUser question: {message}'
    )
    response = client.chat.completions.create(
        model=CHAT_MODEL,
        messages=[
            {'role': 'system', 'content': system},
            {'role': 'user', 'content': user_content},
        ],
        max_tokens=300,
    )
    return response.choices[0].message.content.strip()


def _category_digest(category, canned_fallback):
    from news.models import Article

    articles = list(
        Article.objects.filter(category=category).order_by('-published_at')[:3]
    )
    if not articles:
        return canned_fallback
    bullets = '\n'.join(f'• {a.title}' for a in articles)
    count = Article.objects.filter(category=category).count()
    return f'You have {count} {category.lower()} article{"s" if count != 1 else ""} today:\n\n{bullets}'


def _mock_chat(message):
    from news.models import Article, Category

    lower = message.lower()

    if 'tech' in lower and ('summary' in lower or 'summarize' in lower):
        return _category_digest(
            Category.TECH,
            "Here are today's top tech highlights:\n\n"
            '• AI chips surge in data center demand\n'
            '• Open-source LLMs gain enterprise adoption\n'
            '• Quantum computing reaches new stability milestones',
        )

    if 'crypto' in lower or 'finance' in lower:
        return _category_digest(
            Category.FINANCE,
            'Finance highlights: crypto regulatory clarity is driving institutional '
            'adoption, and central bank digital currencies are gaining momentum globally.',
        )

    if 'world' in lower or 'politics' in lower:
        return _category_digest(
            Category.WORLD,
            'Key global themes today: energy transition accelerates with international '
            'cooperation, and trade policy shifts continue reshaping supply chains.',
        )

    if 'brief' in lower or 'short' in lower:
        return 'Brief mode activated: all responses will be concise (≤20 words).'

    if 'health' in lower:
        return _category_digest(
            Category.HEALTH,
            'Health highlight: digital therapeutics show strong patient engagement '
            'rates in mental health treatment platforms.',
        )

    if 'sports' in lower:
        return _category_digest(
            Category.SPORTS,
            'Sports update: carbon-neutral stadiums are leading a sustainability '
            'revolution, with significant energy reduction through smart building systems.',
        )

    if 'environment' in lower or 'climate' in lower:
        return _category_digest(
            Category.ENVIRONMENT,
            'Environmental breakthrough: ocean cleanup technology is removing plastic '
            'while AI monitors marine ecosystem health in real time.',
        )

    if 'culture' in lower or 'entertainment' in lower or 'movie' in lower or 'music' in lower:
        return _category_digest(
            Category.CULTURE,
            'Culture highlight: streaming platforms are investing heavily in interactive '
            'and AI-personalized storytelling formats.',
        )

    if 'science' in lower or 'research' in lower:
        return _category_digest(
            Category.SCIENCE,
            'Science highlight: researchers are reporting steady progress across '
            'genomics, materials science, and space exploration this week.',
        )

    if 'today' in lower and 'summar' in lower:
        parts = []
        for category in Category:
            count = Article.objects.filter(category=category).count()
            if count:
                parts.append(f'{category.label}: {count} article{"s" if count != 1 else ""}')
        if parts:
            return "Today's coverage across categories:\n\n" + '\n'.join(f'• {p}' for p in parts)
        return "Today's top stories will appear here once articles have been fetched."

    return (
        'I can help you with summaries and insights on Tech, Finance, World, Health, '
        "Culture, Sports, Environment, or Science. Try asking about a topic or say "
        "'summarize today' for highlights."
    )
