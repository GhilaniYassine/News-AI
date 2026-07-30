from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from news.models import Article, Category

from . import llm
from .serializers import ChatRequestSerializer

RETRIEVAL_LIMIT = 5

CATEGORY_KEYWORDS = {
    Category.TECH: ['tech'],
    Category.FINANCE: ['finance', 'crypto', 'market', 'economy'],
    Category.WORLD: ['world', 'politics', 'global'],
    Category.HEALTH: ['health', 'medical'],
    Category.CULTURE: ['culture', 'entertainment', 'movie', 'music'],
    Category.SPORTS: ['sports', 'game', 'match'],
    Category.ENVIRONMENT: ['environment', 'climate'],
    Category.SCIENCE: ['science', 'research'],
}


def relevant_articles(message, limit=RETRIEVAL_LIMIT):
    """Pragmatic keyword/category filter over Article — not RAG/embeddings."""
    lower = message.lower()
    matched_categories = [
        category for category, keywords in CATEGORY_KEYWORDS.items()
        if any(keyword in lower for keyword in keywords)
    ]
    queryset = Article.objects.all()
    if matched_categories:
        queryset = queryset.filter(category__in=matched_categories)
    return list(queryset.order_by('-published_at')[:limit])


class ChatView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'chat'

    def post(self, request):
        serializer = ChatRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        message = serializer.validated_data['message']
        content = llm.chat(message, relevant_articles(message))
        return Response({'content': content})
