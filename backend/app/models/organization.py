from django.db import models
from django.contrib.auth.models import User


class Organisation(models.Model):
    name = models.CharField(max_length=255)
    slug = models.SlugField(unique=True)
    team_size = models.IntegerField(null=True, blank=True)

    def __str__(self):
        return self.name


class Role(models.Model):
    slug = models.CharField(max_length=50, unique=True)  
    name = models.CharField(max_length=100)            
    level = models.IntegerField(default=1)

    def __str__(self):
        return self.slug


class OrgUser(models.Model):  
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="org_memberships")
    org = models.ForeignKey(Organisation, on_delete=models.CASCADE, related_name="members")
    role = models.ForeignKey(Role, on_delete=models.SET_NULL, null=True, blank=True)

    class Meta:
        unique_together = ("user", "org")

    def __str__(self):
        role_slug = self.role.slug if self.role else "NO_ROLE"
        return f"{self.user.email} - {self.org.name} - {role_slug}"