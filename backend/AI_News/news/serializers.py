from rest_framework import serializers

from .models import Article


class ArticleListSerializer(serializers.ModelSerializer):
    readTime = serializers.IntegerField(source='read_time', read_only=True)
    image = serializers.URLField(source='image_url', read_only=True)
    isSaved = serializers.SerializerMethodField()

    class Meta:
        model = Article
        fields = [
            'id', 'title', 'source', 'category', 'tags', 'image',
            'excerpt', 'summary', 'published_at', 'readTime', 'link', 'isSaved',
        ]

    def get_isSaved(self, obj):
        # Annotated on the queryset (see ArticleViewSet.get_queryset) to avoid
        # one SavedArticle query per article; falls back to False if absent
        # (e.g. a plain Article.objects.create() in a test).
        return bool(getattr(obj, 'is_saved_by_user', False))


class ArticleDetailSerializer(ArticleListSerializer):
    class Meta(ArticleListSerializer.Meta):
        fields = ArticleListSerializer.Meta.fields + ['content']
