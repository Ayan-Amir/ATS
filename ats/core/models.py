from django.conf import settings
from django.core.validators import FileExtensionValidator
from django.db import models
from django_extensions.db.models import TimeStampedModel
from simple_history.models import HistoricalRecords

from ats.core.permission_operations import OPERATIONS


class Image(TimeStampedModel):
    """A generic uploaded image, referenced by id from any other model/payload."""

    file = models.FileField(
        upload_to="images/%Y/%m/",
        validators=[FileExtensionValidator(allowed_extensions=["png", "jpg", "jpeg", "webp"])],
    )
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="uploaded_images",
    )

    def __str__(self):
        return self.file.name


class Operation(models.Model):
    """Permission-only model.

    Creates no database table but gives the operation-level permissions a
    ContentType to hang off, so they are fully decoupled from any model's
    CRUD (add/change/delete/view) permissions.
    """

    class Meta:
        managed = False
        default_permissions = ()
        permissions = OPERATIONS


# ---------------------------------------------------------------------------
# Per-user permission overrides
# ---------------------------------------------------------------------------
class PermissionOverride(TimeStampedModel):
    """A per-user override that layers on top of the user's group defaults.

    ``granted`` adds a permission the role lacks; ``revoked`` removes one the
    role grants (revoke wins over the group default). ``inherited`` (or the
    absence of a row) is a no-op — the group default applies. The custom auth
    backend resolves these into the effective permission set.
    """

    class State(models.TextChoices):
        INHERITED = "inherited", "Inherited"
        GRANTED = "granted", "Granted"
        REVOKED = "revoked", "Revoked"

    state = models.CharField(
        max_length=10,
        choices=State.choices,
        default=State.INHERITED,
    )
    reason = models.TextField(blank=True, default="")

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="permission_overrides",
    )
    permission = models.ForeignKey(
        "auth.Permission",
        on_delete=models.CASCADE,
        related_name="user_permission_overrides",
    )
    granted_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="permission_overrides_made",
    )
    history = HistoricalRecords()

    class Meta(TimeStampedModel.Meta):
        constraints = [
            models.UniqueConstraint(
                fields=["user", "permission"],
                name="uniq_user_permission_override",
            )
        ]
        indexes = [models.Index(fields=["user", "state"])]

    def __str__(self):
        return f"{self.user} · {self.perm_label} · {self.state}"

    @property
    def perm_label(self) -> str:
        return f"{self.permission.content_type.app_label}.{self.permission.codename}"
