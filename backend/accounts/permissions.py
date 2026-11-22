from rest_framework.permissions import BasePermission


class IsAdminRole(BasePermission):
    """Hanya pengguna dengan peran Admin (KF-03)."""

    message = "Hanya Admin yang boleh melakukan aksi ini."

    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and user.is_admin_role)


class IsStudentRole(BasePermission):
    """Hanya pengguna dengan peran Student (KF-03)."""

    message = "Fitur ini khusus peserta didik."

    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and not user.is_admin_role)
