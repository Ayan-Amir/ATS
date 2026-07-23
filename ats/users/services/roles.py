from django.contrib.auth.models import Group
from django.db import transaction

from ats.users.constants import ALL_ROLE_GROUPS, ROLE_KEYS


def get_user_role_key(user) -> str | None:
    """Return the user's single role key, or None if no role group is assigned."""
    group_name = user.groups.filter(name__in=ALL_ROLE_GROUPS).values_list("name", flat=True).first()
    if not group_name:
        return None
    return ROLE_KEYS.get(group_name)


def assign_single_role(user, role_name: str) -> None:
    """Make ``role_name`` the user's only role group.

    Removes any other role group the user currently holds (staff or candidate)
    and adds the target, so a user can never end up with two roles. Non-role
    groups are left untouched. This replaces the ``m2m_changed`` signal that
    used to enforce the invariant by raising — assignment is now explicit and
    self-correcting instead of blocking.
    """
    target, _ = Group.objects.get_or_create(name=role_name)
    with transaction.atomic():
        stale_roles = list(
            user.groups.filter(name__in=ALL_ROLE_GROUPS).exclude(pk=target.pk)
        )
        if stale_roles:
            user.groups.remove(*stale_roles)
        user.groups.add(target)
