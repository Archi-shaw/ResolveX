from django.db import connection
from ninja import Router

router = Router(tags=["Health"])


@router.get("/", auth=None, response={200: dict, 503: dict})
def health(request):
    """Liveness + database readiness probe used by Docker and load balancers."""
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
        db_ok = True
    except Exception:
        db_ok = False
    status = 200 if db_ok else 503
    return status, {"status": "ok" if db_ok else "degraded", "database": db_ok}
