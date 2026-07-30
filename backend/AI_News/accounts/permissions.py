from rest_framework.permissions import BasePermission


class IsVIP(BasePermission):
    """Allows access only to VIP, staff, or superuser accounts."""

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user and user.is_authenticated and (
                user.is_vip() or user.is_staff or user.is_superuser
            )
        )
