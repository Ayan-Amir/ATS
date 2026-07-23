import secrets
from datetime import timedelta

from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from ats.users.choices import InviteStatus
from ats.users.services.brevo import BrevoClient

User = get_user_model()

INVITE_TOKEN_BYTES = 32
INVITE_VALID_FOR = timedelta(days=1)


def send_staff_invitation(user) -> bool:
    """Mint a fresh invite token and email the activation link via Brevo.

    Resending resets acceptance: the invite goes back to PENDING and the user
    must click the new link again before they can sign in.
    """
    user.invite_token = secrets.token_urlsafe(INVITE_TOKEN_BYTES)
    user.invite_sent_at = timezone.now()
    user.invite_accepted_at = None
    user.invite_status = InviteStatus.PENDING
    user.save(
        update_fields=[
            "invite_token",
            "invite_sent_at",
            "invite_accepted_at",
            "invite_status",
        ]
    )
    return BrevoClient().send_staff_invitation_email(
        to_email=user.email, activation_token=user.invite_token
    )


def accept_staff_invitation(*, token: str, email: str) -> None:
    """Mark a pending invite as accepted when the emailed link is opened.

    Idempotent: re-opening an already-accepted link is a no-op. Anything else
    (unknown token, wrong email, or a link older than ``INVITE_VALID_FOR``) is
    rejected.
    """
    user = User.objects.filter(invite_token=token, email__iexact=email).first()
    if user is None:
        raise ValidationError({"detail": "Invalid or expired invitation."})
    if user.invite_status == InviteStatus.ACCEPTED:
        return
    if user.invite_status != InviteStatus.PENDING:
        raise ValidationError({"detail": "Invalid or expired invitation."})
    if user.invite_sent_at is None or timezone.now() - user.invite_sent_at > INVITE_VALID_FOR:
        raise ValidationError(
            {"detail": "This invitation link has expired. Please request a new one."}
        )

    user.invite_status = InviteStatus.ACCEPTED
    user.invite_accepted_at = timezone.now()
    user.save(update_fields=["invite_status", "invite_accepted_at"])
