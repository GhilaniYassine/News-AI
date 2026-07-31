from django.contrib import admin

from .models import Community, CommunityMembership, Entity, EntityRelation


@admin.register(Entity)
class EntityAdmin(admin.ModelAdmin):
    list_display = ['name', 'entity_type', 'updated_at']
    list_filter = ['entity_type']
    search_fields = ['name', 'normalized_name']


@admin.register(EntityRelation)
class EntityRelationAdmin(admin.ModelAdmin):
    list_display = ['source', 'relation_type', 'target', 'weight']
    list_filter = ['relation_type']
    search_fields = ['source__name', 'target__name']


class CommunityMembershipInline(admin.TabularInline):
    model = CommunityMembership
    extra = 0


@admin.register(Community)
class CommunityAdmin(admin.ModelAdmin):
    list_display = ['id', 'level', 'summary']
    inlines = [CommunityMembershipInline]
