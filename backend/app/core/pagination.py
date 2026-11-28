import math

DEFAULT_PAGE_SIZE = 20
MAX_PAGE_SIZE = 100


def paginate(queryset, page=1, page_size=DEFAULT_PAGE_SIZE, serializer=None):
    """Page a queryset and return the standard list envelope used by every list endpoint."""
    page_size = max(1, min(int(page_size or DEFAULT_PAGE_SIZE), MAX_PAGE_SIZE))
    count = queryset.count()
    total_pages = max(1, math.ceil(count / page_size))
    page = max(1, min(int(page or 1), total_pages))
    start = (page - 1) * page_size
    items = list(queryset[start : start + page_size])
    if serializer:
        items = [serializer(item) for item in items]
    return {
        "items": items,
        "count": count,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages,
    }
