from django.contrib.auth.models import AbstractUser
from django.db import models

from .choices import InviteStatus
from .fields import EmailField
from .managers import UserManager


class User(AbstractUser):
    email = EmailField(unique=True)

    username = None
    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []

    active_jti = models.CharField(max_length=255, null=True, blank=True)
    created_at = models.DateTimeField(null=True, blank=True)

    # Staff invitation gate: a staff user may only sign in once an admin has
    # emailed them an invite and they have accepted it by clicking the link.
    invite_status = models.CharField(
        max_length=16,
        choices=InviteStatus.choices,
        default=InviteStatus.NONE,
        help_text="Staff sign-in gate: only ACCEPTED invitees may log in to the staff portal.",
    )
    invite_token = models.CharField(max_length=255, null=True, blank=True, unique=True)
    invite_sent_at = models.DateTimeField(null=True, blank=True)
    invite_accepted_at = models.DateTimeField(null=True, blank=True)

    objects = UserManager()

    def __str__(self):
        return self.email
