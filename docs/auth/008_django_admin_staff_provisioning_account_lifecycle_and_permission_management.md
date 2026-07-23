---
ticket_id: AUTH-008
name: "Django Admin: Staff Role & Permission Management"
status: "To Do"
---

# Django Admin: Staff Role & Permission Management

## Description

Configure Django Admin as the interface for staff role assignment and permission overrides. No in-app admin module. No Admin staff role. No REST endpoints for admin operations.

**UPDATED:** Staff accounts are no longer created, invited, deactivated, or reactivated through Django Admin — all of that is now handled entirely by the Keep Kaam login-time check (Ticket 010): a Staff record is auto-created on first permanent login, and there is no admin block/deny/deactivate action at all. Django Admin's only remaining responsibility for staff is editing role and permission overrides on already-existing records.

**NOTE:** No hi-fi designs needed — uses Django Admin built-in UI customized with admin classes. Admin operations are NOT exposed as REST endpoints.

## Tasks

- [ ] **User admin model registration** (Dev) — Register User in Django Admin. Display (read-only, since ATS doesn't create/edit these fields): email, `keep_kaam_user_id`, `created_at`. Editable: group/role, permission overrides. Filters: groups. Search: email.
- [ ] **Role assignment** (Dev) — Admin can change an existing Staff member's Django Group (role) at any time. This is the sole lifecycle action an admin performs on a Staff record.
- [ ] **Permission override management** (Dev) — Expose: role defaults, existing overrides, individual toggles. Reset to role default available.
- [ ] **QA: Django Admin testing** (QA) — 1. Role change on an existing Staff record → takes effect immediately 2. Overrides visible and editable 3. Reset to defaults works 4. No REST endpoints for admin ops 5. No create/invite/deactivate/reactivate actions exist anywhere in the admin UI for Staff **(NEW)** 6. Identity fields (email, `keep_kaam_user_id`, `google_id`, `created_at`) are read-only in the admin UI **(NEW)**


## Acceptance Criteria

| # | Criterion | Verified By |
| --- | --- | --- |
| AC1 **(UPDATED)** | An admin can change an existing staff member's role at any time, and the change takes effect immediately | QA |
| AC2 | Permission overrides are visible, editable, and can be reset to role defaults in Django Admin | QA |
| AC3 | Admin operations happen only through Django Admin — there are no web API endpoints for any of these actions | QA |
| AC4 | The role assignment field only allows selecting one role per user — not multiple | QA |
| AC5 **(NEW)** | Django Admin has no action to create, invite, deactivate, or reactivate a Staff account — those concepts don't exist in this model | QA |
