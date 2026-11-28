from datetime import datetime
from typing import Optional

from ninja import Schema


class CreateTicketSchema(Schema):
    title: str
    description: str
    priority: str = "MEDIUM"
    due_date: Optional[datetime] = None


class UpdateTicketSchema(Schema):
    title: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[str] = None
    due_date: Optional[datetime] = None


class AssignTicketSchema(Schema):
    assigned_to: int


class TicketStatusUpdateSchema(Schema):
    status: str


class TicketCommentSchema(Schema):
    message: str
    is_internal: bool = False
