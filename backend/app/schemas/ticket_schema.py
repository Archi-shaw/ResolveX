from typing import Optional
from ninja import Schema
from datetime import datetime


class CreateTicketSchema(Schema):
    title: str
    description: str
    priority: str


class AssignTicketSchema(Schema):
    assigned_to: int


class TicketStatusUpdateSchema(Schema):
    status: str
   

class TicketCommentSchema(Schema):
    message: str


class TicketResponseSchema(Schema):
    id: int
    title: str
    description: str
    created_by: str
    assigned_to: Optional[str] = None
    priority: str
    status: str
    created_at: datetime
    updated_at: datetime
    due_date: Optional[datetime] = None
    duration: str


class TicketListSchema(Schema):
    id: int
    title: str
    created_by: str
    assigned_to: Optional[str] = None
    priority: str
    status: str
    created_at: datetime
    duration: str


class TicketFilterSchema(Schema):
    status: Optional[str] = None
    priority: Optional[str] = None
    assigned_to: Optional[int] = None
    created_by: Optional[int] = None


class TicketAnalyticsSchema(Schema):
    total_tickets: int
    open_tickets: int
    in_progress_tickets: int
    resolved_tickets: int
    closed_tickets: int