from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import CustomUser

@admin.register(CustomUser)
class CustomUserAdmin(UserAdmin):
    """Custom User Admin with role management"""
    
    # Fields to display in the user list
    list_display = ('email', 'first_name', 'last_name', 'role', 'is_staff', 'is_active', 'date_joined')
    list_filter = ('role', 'is_staff', 'is_active', 'date_joined')
    search_fields = ('email', 'first_name', 'last_name')
    ordering = ('email',)
    
    # Fields for the user detail/edit form
    fieldsets = UserAdmin.fieldsets + (
        ('Role Management', {
            'fields': ('role',),
            'description': 'Manage user role and permissions'
        }),
    )
    
    # Fields for adding new user
    add_fieldsets = UserAdmin.add_fieldsets + (
        ('Personal Info', {
            'fields': ('first_name', 'last_name', 'email'),
        }),
        ('Role', {
            'fields': ('role',),
        }),
    )
    
    # Actions for bulk operations
    actions = ['make_vip', 'make_visitor']
    
    def make_vip(self, request, queryset):
        """Admin action to make users VIP"""
        updated = queryset.update(role=CustomUser.VIP)
        self.message_user(request, f'{updated} users were successfully marked as VIP.')
    make_vip.short_description = "Mark selected users as VIP"
    
    def make_visitor(self, request, queryset):
        """Admin action to make users Visitor"""
        updated = queryset.update(role=CustomUser.VISITOR)
        self.message_user(request, f'{updated} users were successfully marked as Visitor.')
    make_visitor.short_description = "Mark selected users as Visitor"