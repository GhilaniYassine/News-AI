import django_filters as filters

from .models import Article


class CharInFilter(filters.BaseInFilter, filters.CharFilter):
    """Comma-separated multi-value filter (e.g. ?category=Tech,Sports) - a
    plain `filterset_fields = ['category']` only supports one exact value,
    which can't express "any of my preferred categories" for the
    personalized-dashboard "All" view."""


class ArticleFilter(filters.FilterSet):
    category = CharInFilter(field_name='category', lookup_expr='in')

    class Meta:
        model = Article
        fields = ['category']
