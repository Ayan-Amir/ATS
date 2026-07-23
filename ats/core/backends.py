from allauth.account.auth_backends import AuthenticationBackend as AllauthBackend
from django.contrib.auth.backends import ModelBackend

from ats.core.models import PermissionOverride

_OVERRIDE_CACHE = "_override_perm_cache"


class OverrideModelBackend(ModelBackend):
    """ModelBackend that layers per-user overrides on top of group defaults.

    Effective set = (group ∪ user_permissions ∪ granted overrides) − revoked.
    Because ``has_perm`` and ``get_all_permissions`` route through the auth
    backends everywhere (DRF, admin, template tags), a ``revoked`` override
    beats a group grant on every surface.
    """

    def get_all_permissions(self, user_obj, obj=None):
        # Object-level perms and inactive/anonymous users fall through to super.
        if obj is not None or not user_obj.is_active or user_obj.is_anonymous:
            return super().get_all_permissions(user_obj, obj)
        if not hasattr(user_obj, _OVERRIDE_CACHE):
            base = super().get_all_permissions(user_obj, obj)
            granted, revoked = self._override_sets(user_obj)
            setattr(user_obj, _OVERRIDE_CACHE, (base | granted) - revoked)
        return getattr(user_obj, _OVERRIDE_CACHE)

    def has_perm(self, user_obj, perm, obj=None):
        if not user_obj.is_active:
            return False
        return perm in self.get_all_permissions(user_obj, obj)

    @staticmethod
    def _override_sets(user_obj) -> tuple[set[str], set[str]]:
        rows = (
            PermissionOverride.objects.filter(user=user_obj)
            .exclude(state=PermissionOverride.State.INHERITED)
            .select_related("permission", "permission__content_type")
        )
        granted: set[str] = set()
        revoked: set[str] = set()
        for row in rows:
            label = f"{row.permission.content_type.app_label}.{row.permission.codename}"
            if row.state == PermissionOverride.State.GRANTED:
                granted.add(label)
            else:
                revoked.add(label)
        return granted, revoked


class NoPermsAllauthBackend(AllauthBackend):
    """allauth backend kept only for its ``authenticate()`` (email/social login).

    Django ORs permissions across all backends, so a plain allauth backend —
    which subclasses ``ModelBackend`` — would re-grant a permission that
    ``OverrideModelBackend`` revoked. Returning no permissions here makes
    ``OverrideModelBackend`` the single source of truth for authorization.
    """

    def get_all_permissions(self, user_obj, obj=None):
        return set()

    def get_group_permissions(self, user_obj, obj=None):
        return set()

    def has_perm(self, user_obj, perm, obj=None):
        return False


def invalidate_perm_cache(user_obj) -> None:
    """Drop cached permissions from a user instance after an override change.

    Django caches computed perms on the instance; call this after writing
    overrides so a subsequent ``has_perm`` in the same process recomputes.
    """
    for attr in ("_perm_cache", "_user_perm_cache", "_group_perm_cache", _OVERRIDE_CACHE):
        user_obj.__dict__.pop(attr, None)
