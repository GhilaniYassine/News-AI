from rest_framework import serializers

from .models import Article


class ArticleListSerializer(serializers.ModelSerializer):
    readTime = serializers.IntegerField(source='read_time', read_only=True)
    image = serializers.URLField(source='image_url', read_only=True)

    class Meta:
        model = Article
        fields = [
            'id', 'title', 'source', 'category', 'tags', 'image',
            'excerpt', 'summary', 'published_at', 'readTime', 'link',
        ]


class ArticleDetailSerializer(ArticleListSerializer):
    class Meta(ArticleListSerializer.Meta):
        fields = ArticleListSerializer.Meta.fields + ['content']
