from django.conf import settings
from rest_framework.exceptions import PermissionDenied

from ats.users.constants import STAFF_PORTAL_GROUPS

STAFF_LOGIN_DENIED = PermissionDenied("Access denied.")


class StaffInvitePendingError(PermissionDenied):
    """Raised when an invited staff member tries to sign in before accepting.

    Kept distinct from the generic ``STAFF_LOGIN_DENIED`` so its helpful detail
    survives the login serializer's blanket "Access denied." masking.
    """

    default_detail = "Please accept the invitation link we emailed you before signing in."


def user_has_staff_group(user) -> bool:
    names = set(user.groups.values_list("name", flat=True))
    return bool(names.intersection(STAFF_PORTAL_GROUPS))


def ensure_candidate_email_allowed(email: str) -> None:
    domain = settings.STAFF_EMAIL_DOMAIN.lower().lstrip("@")
    if email.lower().endswith(f"@{domain}"):
        raise PermissionDenied(
            "Cogent Labs employees cannot access the candidate portal. Use the staff portal."
        )


def ensure_candidate_portal_user(user) -> None:
    if not user.is_active:
        raise PermissionDenied("Account is inactive.")
    if user_has_staff_group(user):
        raise PermissionDenied("This account is registered as a staff member.")
