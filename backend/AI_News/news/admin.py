from django.contrib import admin

from .models import Article, Feed


@admin.register(Feed)
class FeedAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'is_active', 'last_fetched_at', 'last_fetch_status')
    list_filter = ('category', 'is_active')
    search_fields = ('name', 'url')
    ordering = ('name',)


@admin.register(Article)
class ArticleAdmin(admin.ModelAdmin):
    list_display = ('title', 'source', 'category', 'published_at', 'fetched_at')
    list_filter = ('category', 'source')
    search_fields = ('title', 'excerpt')
    ordering = ('-published_at',)
