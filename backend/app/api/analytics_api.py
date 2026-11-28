from datetime import date
from typing import Optional

from ninja import Router

from app.core.exceptions import ValidationFailed
from app.services import analytics_service

router = Router(tags=["Analytics"])


@router.get("/overview/")
def analytics_overview_api(request, date_from: Optional[date] = None, date_to: Optional[date] = None):
    if date_from and date_to and date_from > date_to:
        raise ValidationFailed("date_from must be before date_to")
    if date_from and date_to and (date_to - date_from).days > 366:
        raise ValidationFailed("Date range cannot exceed one year")
    return analytics_service.overview(request.auth, date_from, date_to)
