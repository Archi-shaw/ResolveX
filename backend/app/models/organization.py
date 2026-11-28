from django.conf import settings
from django.db import models
from django.utils import timezone


class Organisation(models.Model):
    name = models.CharField(max_length=255)
    slug = models.SlugField(unique=True)
    team_size = models.IntegerField(null=True, blank=True)
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="owned_organisations",
    )
    # When enabled, anyone who knows the slug can self-register as a USER
    # (e.g. customers raising tickets). Staff roles are always invite-only.
    allow_public_signup = models.BooleanField(default=True)
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name


class Role(models.Model):
    ADMIN = "ADMIN"
    MANAGER = "MANAGER"
    AGENT = "AGENT"
    USER = "USER"

    slug = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=100)
    level = models.IntegerField(default=1)

    def __str__(self):
        return self.slug


class OrgUser(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="org_memberships")
    org = models.ForeignKey(Organisation, on_delete=models.CASCADE, related_name="members")
    role = models.ForeignKey(Role, on_delete=models.SET_NULL, null=True, blank=True)
    is_active = models.BooleanField(default=True)
    joined_at = models.DateTimeField(default=timezone.now)

    class Meta:
        unique_together = ("user", "org")
        indexes = [
            models.Index(fields=["org", "is_active"], name="orguser_org_active_idx"),
        ]

    @property
    def role_slug(self):
        return self.role.slug if self.role else None

    def __str__(self):
        role_slug = self.role.slug if self.role else "NO_ROLE"
        return f"{self.user.email} - {self.org.name} - {role_slug}"
