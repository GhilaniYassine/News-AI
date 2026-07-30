from django.contrib.auth.mixins import UserPassesTestMixin
from django.contrib.auth.decorators import user_passes_test
from django.core.exceptions import PermissionDenied
from django.shortcuts import redirect
from django.contrib import messages

class VIPRequiredMixin(UserPassesTestMixin):
    """Mixin to require VIP role for class-based views"""
    
    def test_func(self):
        return self.request.user.is_authenticated and (
            self.request.user.is_vip() or 
            self.request.user.is_staff or 
            self.request.user.is_superuser
        )
    
    def handle_no_permission(self):
        if not self.request.user.is_authenticated:
            return redirect('login')
        messages.error(self.request, "You need VIP access to view this page.")
        return redirect('home')  # Redirect to home or appropriate page

class StaffOrVIPRequiredMixin(UserPassesTestMixin):
    """Mixin to require Staff or VIP role for class-based views"""
    
    def test_func(self):
        return self.request.user.is_authenticated and (
            self.request.user.is_vip() or 
            self.request.user.is_staff or 
            self.request.user.is_superuser
        )

# Decorator for function-based views
def vip_required(view_func):
    """Decorator to require VIP role for function-based views"""
    def check_vip(user):
        return user.is_authenticated and (
            user.is_vip() or 
            user.is_staff or 
            user.is_superuser
        )
    
    return user_passes_test(check_vip, login_url='login')(view_func)

def staff_or_vip_required(view_func):
    """Decorator to require Staff or VIP role for function-based views"""
    def check_staff_or_vip(user):
        return user.is_authenticated and (
            user.is_vip() or 
            user.is_staff or 
            user.is_superuser
        )
    
    return user_passes_test(check_staff_or_vip, login_url='login')(view_func)

# Permission checker functions
def can_access_dashboard(user):
    """Check if user can access dashboard"""
    return user.is_authenticated and (
        user.is_vip() or 
        user.is_staff or 
        user.is_superuser
    )

def can_access_premium_content(user):
    """Check if user can access premium content"""
    return user.is_authenticated and (
        user.is_vip() or 
        user.is_staff or 
        user.is_superuser
    )

