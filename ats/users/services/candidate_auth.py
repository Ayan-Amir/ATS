from django.contrib.auth import get_user_model

from ats.users.constants import GROUP_CANDIDATE
from ats.users.services.roles import assign_single_role

User = get_user_model()


def ensure_candidate_user(email: str, *, first_name: str = "", last_name: str = "") -> User:
    user, created = User.objects.get_or_create(
        email=email,
        defaults={
            "first_name": first_name,
            "last_name": last_name,
            "is_active": True,
        },
    )
    if created:
        user.set_unusable_password()
        user.save(update_fields=["password"])

    # Ensure the candidate role on every login. The user may already exist
    # (allauth's social login provisions it before this runs), so gating role
    # assignment on ``created`` would leave candidates with no role.
    if not user.groups.filter(name=GROUP_CANDIDATE).exists():
        assign_single_role(user, GROUP_CANDIDATE)
    return user
