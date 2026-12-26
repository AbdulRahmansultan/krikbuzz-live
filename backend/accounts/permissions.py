
from rest_framework.permissions import BasePermission


class IsFan(BasePermission):
    message = "Only fan accounts can access this resource."

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and hasattr(request.user, "profile")
            and request.user.profile.role == "fan"
        )


class IsAdmin(BasePermission):
    message = "Only admin accounts can access this resource."

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and hasattr(request.user, "profile")
            and request.user.profile.role == "admin"
        )


class IsFanOrAdmin(BasePermission):
    message = "You do not have permission to access this resource."

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and hasattr(request.user, "profile")
            and request.user.profile.role in ["fan", "admin"]
        )
