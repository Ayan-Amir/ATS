from django.db import models


class InviteStatus(models.TextChoices):
    NONE = "NONE", "None"
    PENDING = "PENDING", "Pending"
    ACCEPTED = "ACCEPTED", "Accepted"
