---
name: Staff RBAC AUTH-007/008
overview:
  Implement the two-tier permission model for staff — role-based DRF permission classes in
  ats/core/permissions.py, per-view enforcement via permission_classes, User.role_group FK,
  audit log, and deny-by-default. Django Admin as the only management UI.
todos:
  - id: core-permissions
    content:
      "Create ats/core/permissions.py: one DRF BasePermission subclass per role
      (IsHiringManager, IsTALead, IsRecruiter, IsInterviewer, IsEmployee, IsCandidate)
      plus composites (IsStaff, IsAnyStaffRole). All check user.role_group.name."
    status: pending
  - id: user-role-fk
    content: Add User.role_group FK, data migration from groups M2M, update staff_auth/candidate_auth
    status: pending
  - id: view-enforcement
    content:
      "Add permission_classes to every existing view using classes from ats/core/permissions.py.
      IsAuthenticated + role class(es) on staff views; IsAuthenticated + IsCandidate on portal views."
    status: pending
  - id: bootstrap-seed
    content: Idempotent bootstrap_rbac management command — ensure six Group rows + role matrix seed
    status: pending
  - id: django-admin
    content:
      "UserAdmin: role_group only (no groups/user_permissions), AUTH-008 lifecycle restrictions,
      overrides UI, audit readonly, reset-to-default action"
    status: pending
isProject: false
---

# Staff role-based permissions (AUTH-007 + AUTH-008)

## Locked design decisions

| Decision              | Choice                                                                                                    |
| --------------------- | --------------------------------------------------------------------------------------------------------- |
| Permission location   | `ats/core/permissions.py` — no separate app; one DRF permission class per role                            |
| Enforcement layer     | View-level `permission_classes` — **not** middleware, not a service called inside views                   |
| Permission identity   | Role check against `User.role_group.name` (no `django.contrib.auth.Permission` lookup at runtime)         |
| One role per user     | `User.role_group` → `auth.Group`; **no** multi-group Admin UI                                             |
| Staff overrides       | Not in this slice — `role_group` drives access; per-user overrides are a future slice                     |
| Candidate portal      | `role_group` = Candidate; `IsCandidate` class on portal views                                             |
| Old permissions.py    | `ats/users/permissions.py` keeps domain helpers (webhook sig, staff email checks); role classes go to core |

## Ticket traceability

| Source   | Criterion                                                              | Plan section                                  |
| -------- | ---------------------------------------------------------------------- | --------------------------------------------- |
| AUTH-001 | AC2 one role replaces previous                                         | §2 `role_group` FK                            |
| AUTH-007 | AC1–AC4 role defaults, deny-by-default                                 | §1 permission classes, §3 bootstrap            |
| AUTH-007 | AC5 audit on role change                                               | §4 Django Admin `save_model` audit             |
| AUTH-008 | AC1 role change immediate                                              | FK check at request time — no token cache      |
| AUTH-008 | AC4 single role field                                                  | §4 remove `groups` from Admin                 |
| AUTH-008 | AC5 no create/invite/deactivate staff via Admin                        | §4 lifecycle                                  |
| AUTH-008 | AC6 read-only identity                                                 | §4 `email`, `keep_kaam_user_id`, `created_at` readonly |

## Current state

| Area                | Today                                                                                                                        |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Roles               | Constants in [`ats/users/constants.py`](ats/users/constants.py); `Group` rows created ad hoc at login                       |
| User ↔ role         | `AbstractUser.groups` M2M; admin allows multiple groups — conflicts with AUTH-001 / AUTH-008 AC4                             |
| Permission classes  | `ats/users/permissions.py` has domain helpers + `HasKeepKaamWebhookSignature`; **no role permission classes**               |
| View enforcement    | None beyond `IsAuthenticated`; no `permission_classes` per role on any view                                                  |
| Overrides / audit   | None                                                                                                                         |

---

## 1. `ats/core/permissions.py` — role permission classes

Create [`ats/core/permissions.py`](ats/core/permissions.py) with **one `BasePermission` subclass per role**
plus shared composites. All checks read `request.user.role_group.name` against constants from
[`ats/users/constants.py`](ats/users/constants.py).

```python
# ats/core/permissions.py
from rest_framework.permissions import BasePermission
from ats.users.constants import (
    GROUP_HIRING_MANAGER, GROUP_TA_LEAD, GROUP_RECRUITER,
    GROUP_INTERVIEWER, GROUP_EMPLOYEE, GROUP_CANDIDATE,
    STAFF_PORTAL_GROUPS,
)

class _HasRole(BasePermission):
    role_name: str

    def has_permission(self, request, view) -> bool:
        return (
            request.user
            and request.user.is_authenticated
            and getattr(request.user.role_group, "name", None) == self.role_name
        )

class IsHiringManager(_HasRole):
    role_name = GROUP_HIRING_MANAGER

class IsTALead(_HasRole):
    role_name = GROUP_TA_LEAD

class IsRecruiter(_HasRole):
    role_name = GROUP_RECRUITER

class IsInterviewer(_HasRole):
    role_name = GROUP_INTERVIEWER

class IsEmployee(_HasRole):
    role_name = GROUP_EMPLOYEE

class IsCandidate(_HasRole):
    role_name = GROUP_CANDIDATE

class IsStaff(BasePermission):
    """Any staff role (not Candidate)."""
    def has_permission(self, request, view) -> bool:
        return (
            request.user
            and request.user.is_authenticated
            and getattr(request.user.role_group, "name", None) in STAFF_PORTAL_GROUPS
        )
```

**Deny-by-default**: any view without an explicit role class in `permission_classes` that uses only
`IsAuthenticated` is accessible to all authenticated users. Role classes enforce it at view
declaration — adding a new view **must** include the appropriate role class(es) or it will not
have role restriction. Document this in the module docstring.

**Composite (OR) pattern** — use DRF's `|` operator for views accessible to multiple roles:

```python
permission_classes = [IsAuthenticated, IsHiringManager | IsTALead]
```

---

## 2. `User.role_group` FK (replace M2M for roles)

On [`ats/users/models.py`](ats/users/models.py):

- Add `role_group = models.ForeignKey(Group, on_delete=models.PROTECT, null=True, blank=True, related_name="users_with_role")`
- **Data migration**: for each user, if exactly one known role group in `groups`, copy to `role_group`; document multi-group conflict resolution rule in the migration.
- `User.clean()`: reject save if `role_group` is not in `ALL_ROLE_GROUPS` (defense in depth).

Update login provisioning:

- [`ats/users/services/staff_auth.py`](ats/users/services/staff_auth.py): set `role_group` to Employee on create.
- [`ats/users/services/candidate_auth.py`](ats/users/services/candidate_auth.py): set `role_group` to Candidate.
- [`ats/users/permissions.py`](ats/users/permissions.py): update `user_has_staff_group` to check `user.role_group.name in STAFF_PORTAL_GROUPS` instead of M2M query.

---

## 3. View-level enforcement via `permission_classes`

For **every view** in the project, add `permission_classes` using classes from `ats/core/permissions.py`.

### Pattern per view type

| View type               | `permission_classes`                                         |
| ----------------------- | ------------------------------------------------------------ |
| Staff-only, any role    | `[IsAuthenticated, IsStaff]`                                 |
| Role-specific           | `[IsAuthenticated, IsHiringManager]` (or OR composite)       |
| Candidate portal        | `[IsAuthenticated, IsCandidate]`                             |
| Public / unauthenticated | `[]`                                                        |
| Webhook (service-to-svc) | `[HasKeepKaamWebhookSignature]` (stays in users/permissions.py) |

### Role → view matrix (from approved §8 matrix)

Add `permission_classes` to the relevant view when each feature view is created. The role class
expresses **who can access this endpoint** — no separate permission lookup needed at runtime.

| Role class(es)                        | Views to tag (when created)                                     |
| ------------------------------------- | --------------------------------------------------------------- |
| `IsHiringManager`                     | JOR create/submit/revise, scorecard configure                   |
| `IsHiringManager \| IsTALead`         | JOR view                                                        |
| `IsTALead`                            | JOR approve/request_revision/assign_recruiter, analytics views  |
| `IsRecruiter`                         | Kanban, candidates.add_manual, interviews.schedule, offers, onboarding |
| `IsInterviewer`                       | scorecard.submit, availability.manage, interviews.view_assigned |
| `IsEmployee`                          | Referral views                                                  |
| `IsCandidate`                         | Portal: jobs browse/apply, documents, application track         |

---

## 4. Bootstrap groups

- **Management command** `bootstrap_rbac` in `ats/core/management/commands/bootstrap_rbac.py`:
  - Ensure six `Group` rows with names from `constants.py`.
  - Idempotent — safe to re-run locally and in CI.
- No `RoleDefaultPermission` model needed — role is enforced at view level via `permission_classes`.

Keep Kaam default (AUTH-007 AC7): satisfied by Employee assignment in `provision_staff_from_keep_kaam` once switched to `role_group`.

---

## 5. Django Admin (AUTH-008)

Refactor [`ats/users/admin.py`](ats/users/admin.py).

### 5a. One role only (AC4)

| Requirement        | Approach                                                                                                              |
| ------------------ | --------------------------------------------------------------------------------------------------------------------- |
| Single role        | `role_group` only — `ModelChoiceField` queryset = six groups from `constants.py`                                      |
| No multiple groups | Remove `groups` from `fieldsets`, `add_fieldsets`, and `formfield_for_manytomany` hook                                |
| List UI            | `list_display` includes `role_group`; `list_filter` uses `role_group`                                                 |
| Replace on change  | Saving a new `role_group` replaces prior role; write `role_change` audit event to `PermissionAuditLog`               |

### 5b. Staff lifecycle (AC5)

| Requirement            | Approach                                                                                           |
| ---------------------- | -------------------------------------------------------------------------------------------------- |
| No admin user creation | `has_add_permission` → `False`                                                                     |
| No invite/deactivate   | `is_active` read-only for staff users in Admin                                                     |
| Sole lifecycle edit    | Changing `role_group` on an existing staff user is the only staff lifecycle action in Admin        |

### 5c. Identity & permissions (AC2, AC6)

| Requirement         | Approach                                                                                     |
| ------------------- | -------------------------------------------------------------------------------------------- |
| Read-only identity  | `email`, `keep_kaam_user_id`, `created_at` (and `google_id` if present) in `readonly_fields` |
| No raw Django perms | Remove `user_permissions` from fieldsets                                                     |

### 5d. Audit log

- `PermissionAuditLog` model in `ats/core/models.py` (append-only): `event_type`, `actor`, `target_user`, `old_value`, `new_value`, `timestamp`.
- Register as read-only admin (no add/change/delete).
- Audit `role_change` event on every `role_group` update in `UserAdmin.save_model`.

---

## 6. What stays in `ats/users/permissions.py`

Domain helpers that are **not** role checks stay where they are:

- `user_has_staff_group(user)` — updated to check `role_group` FK
- `ensure_staff_email_domain(email)`
- `ensure_keep_kaam_staff_eligible(kk_user)`
- `ensure_candidate_email_allowed(email)`
- `ensure_candidate_portal_user(user)`
- `HasKeepKaamWebhookSignature` — service-to-service HMAC class

Role permission classes (`IsHiringManager`, `IsTALead`, etc.) live **only** in `ats/core/permissions.py`.

---

## 7. What is explicitly out of scope (this slice)

- Per-user `UserPermissionOverride` (Granted/Revoked rows) — role-level `permission_classes` is the enforcer for now.
- `django.contrib.auth.Permission` / `ContentType` placeholder models — not needed when enforcement is role classes.
- Effective permission service (`get_effective_permission_ids`) — no DB permission lookup at request time.
- Exposing effective permissions on `/me`.
- In-app Admin UI (PRD 4.14) — Django Admin only per AUTH-008.

---

## 8. Tests (minimal, high value)

In `ats/core/tests/test_permissions.py`:

- Each role class grants access only to the matching role, denies all others.
- `IsStaff` grants all staff roles, denies Candidate and anonymous.
- OR composite (`IsHiringManager | IsTALead`) grants both, denies others.
- `user_has_staff_group` (in users/permissions.py) returns correct value after `role_group` FK set.
- `role_group` FK: staff provisioning sets Employee; candidate provisioning sets Candidate.
- UserAdmin has no `groups` field; `role_group` field present in fieldsets.
- Audit `role_change` row created on role update in admin.

---

## 9. Suggested implementation order

1. Add `User.role_group` FK + data migration (`ats/users/models.py`).
2. Create `ats/core/permissions.py` with all role classes.
3. Update `staff_auth` / `candidate_auth` / `user_has_staff_group` to use `role_group`.
4. Add `permission_classes` to every existing view.
5. `bootstrap_rbac` management command in `ats/core/management/commands/`.
6. `PermissionAuditLog` model in `ats/core/models.py` + audit in `UserAdmin.save_model`.
7. **UserAdmin overhaul**: `role_group` only, no `groups`/`user_permissions`, lifecycle restrictions.
8. Tests.

---

## 10. Role → permission matrix (reference for tagging views)

Legend: **HM** Hiring Manager · **TAL** Talent Acquisition Lead · **REC** Recruiter · **INT** Interviewer · **EMP** Employee · **CAND** Candidate

| Permission / View area             | HM  | TAL | REC | INT | EMP | CAND |
| ---------------------------------- | --- | --- | --- | --- | --- | ---- |
| JOR view                           | Y   | Y   | Y   |     |     |      |
| JOR create/submit/revise           | Y   |     |     |     |     |      |
| JOR approve/request_revision       |     | Y   |     |     |     |      |
| JOR assign_recruiter/interviewers  |     | Y   |     |     |     |      |
| Scorecard configure                | Y   |     |     |     |     |      |
| Scorecard submit                   |     |     |     | Y   |     |      |
| Analytics / recruiter performance  |     | Y   |     |     |     |      |
| Job posting edit                   |     |     | Y   |     |     |      |
| Kanban manage                      |     |     | Y   |     |     |      |
| Candidates add manual              |     |     | Y   |     |     |      |
| Interviews schedule                |     |     | Y   |     |     |      |
| Interviews view (assigned)         |     |     | Y   | Y   |     |      |
| Availability manage                |     |     |     | Y   |     |      |
| Assessments manage                 |     |     | Y   |     |     |      |
| Offers issue                       |     |     | Y   |     |     |      |
| Onboarding manage                  |     |     | Y   |     |     |      |
| Blacklist flag view                |     |     | Y   |     |     |      |
| Referrals submit/track             |     |     |     |     | Y   |      |
| Portal jobs browse/apply           |     |     |     |     |     | Y    |
| Portal documents upload            |     |     |     |     |     | Y    |
| Portal application track           |     |     |     |     |     | Y    |

**Excluded (superuser / Django Admin only):** job card templates, per-user permission admin, blacklist manage, staff user create/role assign.
