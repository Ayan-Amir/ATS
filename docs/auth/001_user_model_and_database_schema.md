---
ticket_id: AUTH-001
name: User Model & Database Schema
status: "To Do"
---

# User Model & Database Schema

## Description

Implement the core User model and database migrations for CATS. This is the foundational data layer all other tickets depend on. Uses a single User entity — portal identity determined by auth path and domain rules, not separate tables.

**UPDATED:** Staff identity is authenticated via Keep Kaam (Ticket 010) in real time on every login — there is no invitation/activation flow for staff, so `invitation_token` and `invited_at` are removed. `keep_kaam_user_id` is set the moment a Staff record is auto-created on first login, not during any separate provisioning step.

**NOTE:** Lo-fi designs available. No UI screens required for this ticket (backend-only data layer).

## Tasks

- [ ] **Create custom User model** (Dev) — Extend `AbstractBaseUser`. Fields:
  - `email` — VARCHAR(255), Google account email
  - `keep_kaam_user_id` — VARCHAR(255), nullable, unique — links this Staff record to their identity in Keep Kaam, set automatically on first successful login **(NEW)**
  - `is_active` — BOOLEAN, account active status. For Candidates this is meaningful and admin/system-managed as before. For Staff, there is no admin deactivate action (Ticket 010) — a Staff record is effectively always active once auto-created; access is gated live by the Keep Kaam login-time check, not by this flag.
  - `active_jti` — VARCHAR(255), nullable, JTI of most recent valid JWT
  - `created_at` — TIMESTAMP
  - `updated_at` — TIMESTAMP
  - **REMOVED:** `invitation_token`, `invited_at` — no invitation/activation flow exists for staff.
- [ ] **Configure Django Groups** (Dev) — Create Groups: Hiring Manager, Talent Acquisition Lead, Recruiter, Interviewer, Employee, Candidate. Users linked via single ForeignKey (or OneToOneField) to Django Group — one role per user
- [ ] **Add database indexes** (Dev) — Unique on `keep_kaam_user_id` **(NEW)**.
- [ ] **Django superuser support** (Dev) — `createsuperuser` works with custom model. Superuser email/password for Django Admin only. Panel not exposed to end users.
- [ ] **QA: Model & migration verification** (QA) — `is_active` boolean works correctly; single-role assignment enforced; user cannot belong to more than one group; migrations forward and rollback; superuser admin login works; non-superusers blocked from admin; `keep_kaam_user_id` uniqueness enforced **(NEW)**


## Acceptance Criteria

| # | Criterion | Verified By |
| --- | --- | --- |
| AC1 | The user database stores all required information: unique email, Google account link, active/inactive status, login session tracker, and timestamps | QA |
| AC2 | Each user can only be assigned one role at a time — assigning a new role replaces the previous one | QA |
| AC3 | Database setup can be applied and reversed cleanly without losing data | QA |
| AC4 | A system administrator account can be created and used to log into the management panel; regular users cannot access this panel | QA |
| AC5 | User lookups by email, Google ID, and session are fast and efficient | QA |
| AC6 **(NEW)** | Each Staff record can store a `keep_kaam_user_id` linking it to the employee's Keep Kaam identity, used for authentication lookups | QA |
