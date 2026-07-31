from django.db.models import Exists, OuterRef, Value
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.filters import SearchFilter
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from graphrag.retriever import related_to_article

from .filters import ArticleFilter
from .models import Article, SavedArticle
from .serializers import ArticleDetailSerializer, ArticleListSerializer


class ArticleViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [AllowAny]
    filter_backends = [DjangoFilterBackend, SearchFilter]
    filterset_class = ArticleFilter
    search_fields = ['title', 'excerpt', 'content']

    def get_queryset(self):
        # No select_related('feed') - neither serializer exposes a `feed`
        # field, so that join would be fetched every request and discarded.
        queryset = Article.objects.all()
        user = self.request.user
        if user.is_authenticated:
            is_saved = Exists(SavedArticle.objects.filter(user=user, article=OuterRef('pk')))
        else:
            is_saved = Value(False)
        queryset = queryset.annotate(is_saved_by_user=is_saved)
        if self.action == 'saved':
            queryset = queryset.filter(is_saved_by_user=True)
        return queryset

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return ArticleDetailSerializer
        return ArticleListSerializer

    @action(detail=True, methods=['post', 'delete'], permission_classes=[IsAuthenticated])
    def save(self, request, pk=None):
        article = self.get_object()
        if request.method == 'POST':
            SavedArticle.objects.get_or_create(user=request.user, article=article)
            return Response(status=status.HTTP_201_CREATED)
        SavedArticle.objects.filter(user=request.user, article=article).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def saved(self, request):
        page = self.paginate_queryset(self.filter_queryset(self.get_queryset()))
        serializer = self.get_serializer(page, many=True)
        return self.get_paginated_response(serializer.data)

    @action(detail=True, methods=['get'], permission_classes=[AllowAny])
    def related(self, request, pk=None):
        # Pure graph-based recommendation (Entity/EntityRelation, no query
        # text, no ChromaDB) - see graphrag/retriever.py::related_to_article.
        article = self.get_object()
        serializer = ArticleListSerializer(related_to_article(article), many=True)
        return Response(serializer.data)
