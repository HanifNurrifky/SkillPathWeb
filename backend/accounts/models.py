from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """Pengguna SkillPath. Peran dibedakan lewat field `role` (KF-03)."""

    class Role(models.TextChoices):
        STUDENT = "student", "Peserta Didik"
        ADMIN = "admin", "Admin"

    email = models.EmailField(unique=True)
    role = models.CharField(
        max_length=10,
        choices=Role.choices,
        default=Role.STUDENT,
    )

    @property
    def is_admin_role(self) -> bool:
        return self.role == self.Role.ADMIN

    def __str__(self) -> str:
        return f"{self.username} ({self.get_role_display()})"
