from django.db import models

from news.models import Article


class EntityType(models.TextChoices):
    PERSON = 'PERSON', 'Person'
    ORGANIZATION = 'ORGANIZATION', 'Organization'
    LOCATION = 'LOCATION', 'Location'
    TOPIC = 'TOPIC', 'Topic'
    EVENT = 'EVENT', 'Event'
    OTHER = 'OTHER', 'Other'


class Entity(models.Model):
    # Normalized (lowercased, whitespace-collapsed) form of `name`, used as
    # the get-or-create key during ingestion so "OpenAI" and "openai" from
    # two different articles resolve to the same node instead of duplicating.
    normalized_name = models.CharField(max_length=300, unique=True, db_index=True)
    name = models.CharField(max_length=300)
    entity_type = models.CharField(max_length=20, choices=EntityType.choices, default=EntityType.OTHER)
    # Accumulated across every article that mentions this entity - each
    # ingestion pass appends new context rather than overwriting, so the
    # description gets richer as more articles come in.
    description = models.TextField(blank=True)
    articles = models.ManyToManyField(Article, related_name='entities', blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = 'entities'
        ordering = ['name']

    def __str__(self):
        return self.name


class EntityRelation(models.Model):
    source = models.ForeignKey(Entity, related_name='relations_from', on_delete=models.CASCADE)
    target = models.ForeignKey(Entity, related_name='relations_to', on_delete=models.CASCADE)
    relation_type = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    # Which article this specific extraction came from - kept for
    # provenance/debuggability (e.g. "why does the graph think X relates to
    # Y?"), not used at query time.
    source_article = models.ForeignKey(Article, related_name='+', on_delete=models.CASCADE, null=True, blank=True)
    # Incremented (not duplicated) every time the same source/target/relation_type
    # triple is re-extracted from a different article - a simple confidence
    # signal: relations repeated across many articles carry more graph weight
    # than a one-off extraction.
    weight = models.PositiveIntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['source', 'target', 'relation_type'], name='unique_entity_relation_triple',
            ),
        ]

    def __str__(self):
        return f'{self.source} -[{self.relation_type}]-> {self.target}'


class Community(models.Model):
    # Flat (level 0) communities for v1 - the field exists so a future
    # hierarchical pass (communities-of-communities, per the Microsoft
    # GraphRAG paper) doesn't require a schema migration to add it later.
    level = models.PositiveIntegerField(default=0)
    summary = models.TextField(blank=True)
    entities = models.ManyToManyField(Entity, through='CommunityMembership', related_name='communities')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = 'communities'

    def __str__(self):
        return f'Community #{self.pk} ({self.entities.count()} entities)'


class CommunityMembership(models.Model):
    community = models.ForeignKey(Community, on_delete=models.CASCADE)
    entity = models.ForeignKey(Entity, on_delete=models.CASCADE)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['community', 'entity'], name='unique_community_membership'),
        ]
