# from django.db import models
# from django.conf import settings
# from django.utils import timezone


# class Ticket(models.Model):
#     PRIORITY_CHOICES = [
#         ("LOW", "Low"),
#         ("MEDIUM", "Medium"),
#         ("HIGH", "High"),
#         ("URGENT", "Urgent"),
#     ]

#     STATUS_CHOICES = [
#         ("OPEN", "Open"),
#         ("ASSIGNED", "Assigned"),
#         ("IN_PROGRESS", "In Progress"),
#         ("RESOLVED", "Resolved"),
#         ("CLOSED", "Closed"),
#     ]

#     organisation = models.ForeignKey(
#         "app.Organisation",
#         on_delete=models.CASCADE,
#         related_name="tickets"
#     )

#     title = models.CharField(max_length=255)
#     description = models.TextField()

#     created_by = models.ForeignKey(
#         settings.AUTH_USER_MODEL,
#         on_delete=models.CASCADE,
#         related_name="created_tickets"
#     )

#     assigned_to = models.ForeignKey(
#         settings.AUTH_USER_MODEL,
#         on_delete=models.SET_NULL,
#         null=True,
#         blank=True,
#         related_name="assigned_tickets"
#     )

#     priority = models.CharField(
#         max_length=20,
#         choices=PRIORITY_CHOICES,
#         default="MEDIUM"
#     )

#     status = models.CharField(
#         max_length=20,
#         choices=STATUS_CHOICES,
#         default="OPEN"
#     )

#     due_date = models.DateTimeField(null=True, blank=True)

#     resolved_at = models.DateTimeField(null=True, blank=True)
#     closed_at = models.DateTimeField(null=True, blank=True)

#     is_escalated = models.BooleanField(default=False)

#     created_at = models.DateTimeField(auto_now_add=True)
#     updated_at = models.DateTimeField(auto_now=True)

#     class Meta:
#         ordering = ["-created_at"]

#     def __str__(self):
#         return self.title

#     @property
#     def duration(self):
#         return timezone.now() - self.created_at
    

# class TicketComment(models.Model):
#     ticket = models.ForeignKey(
#         Ticket,
#         on_delete=models.CASCADE,
#         related_name="comments"
#     )

#     user = models.ForeignKey(
#         settings.AUTH_USER_MODEL,
#         on_delete=models.CASCADE,
#         related_name="ticket_comments"
#     )

#     message = models.TextField()

#     is_internal = models.BooleanField(default=False)

#     created_at = models.DateTimeField(auto_now_add=True)

#     class Meta:
#         ordering = ["created_at"]

#     def __str__(self):
#         return f"Comment on {self.ticket.title}"

from django.db import models
from django.conf import settings
from django.utils import timezone


class Ticket(models.Model):
    PRIORITY_CHOICES = [
        ("LOW", "Low"),
        ("MEDIUM", "Medium"),
        ("HIGH", "High"),
        ("URGENT", "Urgent"),
    ]

    STATUS_CHOICES = [
        ("OPEN", "Open"),
        ("ASSIGNED", "Assigned"),
        ("IN_PROGRESS", "In Progress"),
        ("RESOLVED", "Resolved"),
        ("CLOSED", "Closed"),
    ]

    organisation = models.ForeignKey(
        "app.Organisation",
        on_delete=models.CASCADE,
        related_name="tickets",
    )

    title = models.CharField(max_length=255)
    description = models.TextField()

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="created_tickets",
    )

    assigned_to = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="assigned_tickets",
    )

    priority = models.CharField(max_length=20, choices=PRIORITY_CHOICES, default="MEDIUM")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="OPEN")

    due_date = models.DateTimeField(null=True, blank=True)
    resolved_at = models.DateTimeField(null=True, blank=True)
    closed_at = models.DateTimeField(null=True, blank=True)

    is_closed = models.BooleanField(default=False)
    is_escalated = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.title

    @property
    def duration(self):
        return timezone.now() - self.created_at


class TicketComment(models.Model):
    ticket = models.ForeignKey(
        Ticket,
        on_delete=models.CASCADE,
        related_name="comments",
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="ticket_comments",
    )

    message = models.TextField()
    is_internal = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]

    def __str__(self):
        return f"Comment on {self.ticket.title}"