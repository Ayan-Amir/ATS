---
ticket_id: AUTH-007
name: Roles, Django Groups & Two-Tier Permission Model
status: "To Do"
---

# Roles, Django Groups & Two-Tier Permission Model

## Description

Set up Django Groups for all roles, the custom role-permission mapping layer, permission overrides table, audit log, and deny-by-default. All managed through Django Admin.

**UPDATED:** No structural change to the permission model itself. Accounts auto-created by the Keep Kaam sync (Ticket 010) default to the Employee role; role changes remain a manual Django Admin action exactly as today (Ticket 008), regardless of how the account was created.

## Tasks

- [ ] **Create Django Groups for all roles** (Dev) — Groups: Hiring Manager, TA Lead, Recruiter, Interviewer, Employee, Candidate. Django built-in permissions (CRUD per model) as base. Role descriptions: Hiring Manager — Job Opening Requests, scorecards, notifications; TA Lead — Approve/reject JORs, assign Recruiters, analytics; Recruiter — Kanban, interviews, offers, onboarding; Interviewer — Availability, scorecard submission; Employee — Referrals; Candidate — Browse jobs, apply, upload docs, track status
- [ ] **Custom role-permission mapping** (Dev) — Fine-grained module-level and action-level control on top of Django Groups.
- [ ] **Permission overrides table** (Dev) — Dedicated table. States: Inherited, Granted, Revoked. Override wins over group default.
- [ ] **Deny-by-default for new modules** (Dev) — New modules default to deny for all roles until explicitly granted.
- [ ] **Permission audit log** (Dev) — All changes → immutable entry: who, what, old, new, timestamp.
- [ ] **Concurrent edit handling** (Dev) — Multiple superusers: last-write-wins with full audit trail.
- [ ] **QA: Permissions testing** (QA) — 1. Each role has correct base permissions 2. Override grant → immediate effect 3. Override revoke → immediate 4. Inherited → role default 5. New module → denied 6. Audit entries for every change 7. Concurrent edits logged 8. Revoke beats group grant 9. Keep Kaam sync-created accounts default to Employee role **(NEW)**


## Roles Reference

| Role | Portal | Description |
| --- | --- | --- |
| Hiring Manager | Staff | Creates Job Opening Requests. Configures scorecards. Receives approval/revision notifications. |
| Talent Acquisition Lead | Staff | Approves/rejects Job Opening Requests. Assigns Recruiters. Analytics and Recruiter Performance reports. |
| Recruiter | Staff | Manages Kanban pipeline, schedules interviews, issues offers, triggers onboarding. |
| Interviewer | Staff | Sets availability, submits scorecards. |
| Employee | Staff | Submits and tracks referrals via the Referral Portal. Default role for accounts created by the Keep Kaam sync (Ticket 010). |
| Candidate | Candidate | Browses jobs, applies, uploads documents, tracks application status. |

## Packages Reference

| Area | Approach |
| --- | --- |
| Permissions | Django Groups & built-in Permissions as foundation |
| RBAC | Custom role-permission mapping layer on top of Django Groups |
| Access Token handling | `djangorestframework-simplejwt` |

## Acceptance Criteria

| # | Criterion | Verified By |
| --- | --- | --- |
| AC1 | All 6 roles are set up with the correct default access levels for their job function | QA |
| AC2 | An admin can give a specific user extra access or take away access, overriding what their role normally allows | QA |
| AC3 | If an admin specifically removes a permission from a user, that removal wins even if their role normally includes it | QA |
| AC4 | When a new feature is added to the system, no one has access to it until an admin grants it | QA |
| AC5 | Every permission change is permanently recorded — who changed what, when, and what it was before | QA |
| AC6 | If two admins change the same user's permissions at the same time, the last save wins but both changes are recorded | QA |
| AC7 **(NEW)** | An account created automatically by the Keep Kaam sync is assigned the Employee role by default, and an admin can change it afterward exactly as with any manually created account | QA |
