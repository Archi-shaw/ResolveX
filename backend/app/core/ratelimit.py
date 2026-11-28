"""Fixed-window rate limiting backed by the Django cache (Redis in production)."""

from django.conf import settings
from django.core.cache import cache

from app.core.exceptions import RateLimited
from app.core.middleware import client_ip


def check_rate_limit(request, scope, limit, window_seconds, key_suffix=""):
    if not getattr(settings, "RATE_LIMIT_ENABLED", True):
        return
    ident = client_ip(request) or "unknown"
    key = f"rl:{scope}:{ident}:{key_suffix}".lower()
    added = cache.add(key, 1, timeout=window_seconds)
    if added:
        return
    try:
        count = cache.incr(key)
    except ValueError:
        cache.set(key, 1, timeout=window_seconds)
        return
    if count > limit:
        raise RateLimited("Too many requests. Please wait a moment and try again.")
