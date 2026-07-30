from django.conf import settings
from django.db import models


class Category(models.TextChoices):
    TECH = 'Tech', 'Tech'
    FINANCE = 'Finance', 'Finance'
    WORLD = 'World', 'World'
    HEALTH = 'Health', 'Health'
    CULTURE = 'Culture', 'Culture'
    SPORTS = 'Sports', 'Sports'
    ENVIRONMENT = 'Environment', 'Environment'
    SCIENCE = 'Science', 'Science'


class Feed(models.Model):
    name = models.CharField(max_length=200)
    url = models.URLField(unique=True)
    category = models.CharField(max_length=20, choices=Category.choices)
    is_active = models.BooleanField(default=True)
    last_fetched_at = models.DateTimeField(null=True, blank=True)
    last_fetch_status = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class Article(models.Model):
    feed = models.ForeignKey(Feed, on_delete=models.CASCADE, related_name='articles')
    guid = models.CharField(max_length=500, unique=True, db_index=True)
    link = models.URLField(max_length=1000)
    title = models.CharField(max_length=500)
    source = models.CharField(max_length=200)
    category = models.CharField(max_length=20, choices=Category.choices, db_index=True)
    tags = models.JSONField(default=list, blank=True)
    image_url = models.URLField(max_length=1000, blank=True)
    excerpt = models.TextField(blank=True)
    content = models.TextField(blank=True)
    summary = models.TextField(blank=True)
    summary_generated_at = models.DateTimeField(null=True, blank=True)
    published_at = models.DateTimeField(null=True, blank=True, db_index=True)
    fetched_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-published_at']
        indexes = [models.Index(fields=['category', '-published_at'])]

    def __str__(self):
        return self.title

    @property
    def read_time(self):
        words = len((self.content or self.excerpt).split())
        return max(1, round(words / 200))


class SavedArticle(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='saved_articles')
    article = models.ForeignKey(Article, on_delete=models.CASCADE, related_name='saved_by')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'article')
        ordering = ['-created_at']
