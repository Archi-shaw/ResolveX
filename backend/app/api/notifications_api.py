from ninja import Router

from app.core.pagination import paginate
from app.schemas.serializers import notification_out
from app.services import notification_service

router = Router(tags=["Notifications"])


@router.get("/")
def list_notifications_api(request, page: int = 1, page_size: int = 20, unread: bool = False):
    qs = notification_service.list_notifications(request.auth, unread)
    data = paginate(qs, page, page_size, notification_out)
    data["unread_count"] = notification_service.unread_count(request.auth)
    return data


@router.get("/unread-count/")
def unread_count_api(request):
    return {"unread_count": notification_service.unread_count(request.auth)}


@router.post("/read-all/")
def mark_all_read_api(request):
    updated = notification_service.mark_all_read(request.auth)
    return {"updated": updated, "unread_count": 0}


@router.post("/{notification_id}/read/")
def mark_read_api(request, notification_id: int):
    return notification_out(notification_service.mark_read(request.auth, notification_id))
