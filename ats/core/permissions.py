from rest_framework.permissions import BasePermission


class ActionPermission(BasePermission):
    """Deny-by-default operation gate driven by a per-view ``permission_map``.

    Declare on the view::

        permission_map = {
            "list": "ats_job_view_own",
            "create": "ats_job_create",
            "approve": ["ats_job_approve", "ats_job_view_own"],
            "destroy": ("ats_job_edit_draft", "ats_job_manage_all"),
        }

    The key is the DRF ``action`` (viewsets) or the lowercase HTTP method
    (plain ``APIView``). An action with no entry is denied. A value may be a
    single codename, a list (all required), or a tuple (any one suffices).
    An empty value allows any authenticated user. A new module ships with a
    map referencing operation perms that no group holds yet, so it is denied
    until an admin grants them.

    Bare codenames are resolved against the ``core`` app, where all operation
    permissions live; an explicit ``app_label.codename`` is passed through.
    """

    def has_permission(self, request, view) -> bool:
        user = request.user
        if not (user and user.is_authenticated):
            return False

        permission_map = getattr(view, "permission_map", None)
        if permission_map is None:
            return False

        action = getattr(view, "action", None) or request.method.lower()
        if action not in permission_map:
            return False

        required = permission_map[action]
        if not required:
            return True

        def has(perm: str) -> bool:
            return user.has_perm(perm if "." in perm else f"core.{perm}")

        if isinstance(required, str):
            return has(required)
        if isinstance(required, tuple):
            return any(has(perm) for perm in required)
        return all(has(perm) for perm in required)
