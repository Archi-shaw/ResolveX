"""
URL configuration for the ResolveX Pro API.

All application endpoints live under the versioned Django Ninja API at /api/v1/
(interactive docs at /api/v1/docs). Google sign-in uses the ID-token endpoint
/api/v1/auth/google/, so django-allauth's server-rendered /accounts/ pages are
intentionally not routed: they would allow sign-ups outside the organisation and
invitation model.
"""

from django.contrib import admin
from django.urls import path

from app.api import api

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/", api.urls),
]
