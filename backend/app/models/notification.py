from django.conf import settings
from django.db import models


class Notification(models.Model):
    TICKET_CREATED = "TICKET_CREATED"
    TICKET_ASSIGNED = "TICKET_ASSIGNED"
    TICKET_UNASSIGNED = "TICKET_UNASSIGNED"
    TICKET_STATUS = "TICKET_STATUS"
    TICKET_RESOLVED = "TICKET_RESOLVED"
    TICKET_COMMENT = "TICKET_COMMENT"
    INVITATION_ACCEPTED = "INVITATION_ACCEPTED"
    ROLE_CHANGED = "ROLE_CHANGED"
    MEMBER_JOINED = "MEMBER_JOINED"

    TYPE_CHOICES = [
        (TICKET_CREATED, "Ticket created"),
        (TICKET_ASSIGNED, "Ticket assigned"),
        (TICKET_UNASSIGNED, "Ticket reassigned away"),
        (TICKET_STATUS, "Ticket status changed"),
        (TICKET_RESOLVED, "Ticket resolved"),
        (TICKET_COMMENT, "Ticket comment"),
        (INVITATION_ACCEPTED, "Invitation accepted"),
        (ROLE_CHANGED, "Role changed"),
        (MEMBER_JOINED, "Member joined"),
    ]

    organisation = models.ForeignKey("app.Organisation", on_delete=models.CASCADE, related_name="notifications")
    recipient = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="notifications")
    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="+",
    )
    type = models.CharField(max_length=40, choices=TYPE_CHOICES)
    title = models.CharField(max_length=255)
    message = models.TextField(blank=True, default="")
    ticket = models.ForeignKey(
        "app.Ticket",
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="notifications",
    )
    is_read = models.BooleanField(default=False)
    read_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at", "-id"]
        indexes = [
            models.Index(fields=["recipient", "organisation", "is_read"], name="notif_recipient_read_idx"),
        ]

    def __str__(self):
        return f"{self.type} -> {self.recipient_id}"
