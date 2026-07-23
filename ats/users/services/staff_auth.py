from dataclasses import dataclass

import requests
from django.contrib.auth import get_user_model

from ats.users.choices import InviteStatus
from ats.users.permissions import STAFF_LOGIN_DENIED, StaffInvitePendingError, user_has_staff_group

User = get_user_model()


@dataclass(frozen=True)
class GoogleStaffProfile:
    email: str
    first_name: str
    last_name: str
    sub: str


def verify_staff_google_access_token(access_token: str) -> GoogleStaffProfile:
    if not access_token:
        raise STAFF_LOGIN_DENIED
    try:
        userinfo = requests.get(
            "https://www.googleapis.com/oauth2/v3/userinfo",
            headers={"Authorization": f"Bearer {access_token}"},
            timeout=30,
        )
    except requests.RequestException as exc:
        raise STAFF_LOGIN_DENIED from exc
    if not userinfo.ok:
        raise STAFF_LOGIN_DENIED
    data = userinfo.json()
    email = (data.get("email") or "").strip()
    if not email:
        raise STAFF_LOGIN_DENIED
    return GoogleStaffProfile(
        email=email,
        first_name=(data.get("given_name") or data.get("first_name") or "")[:150],
        last_name=(data.get("family_name") or data.get("last_name") or "")[:150],
        sub=str(data.get("sub") or ""),
    )


def authenticate_staff_with_google(access_token: str) -> User:
    """Sign a staff member in via Google, gated solely by an accepted invite.

    The user is provisioned from the Django admin (email + role group) and
    emailed an invitation. Only an active staff-group user who has accepted
    that invitation may sign in — there is no domain check and no external
    directory lookup.
    """
    google = verify_staff_google_access_token(access_token)
    user = User.objects.filter(email__iexact=google.email).first()
    if user is None or not user.is_active:
        raise STAFF_LOGIN_DENIED
    if not user_has_staff_group(user):
        raise STAFF_LOGIN_DENIED
    if user.invite_status == InviteStatus.PENDING:
        raise StaffInvitePendingError
    if user.invite_status != InviteStatus.ACCEPTED:
        raise STAFF_LOGIN_DENIED
    return user
