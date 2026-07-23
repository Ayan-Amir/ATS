---
ticket_id: AUTH-003
name: Staff Portal Authentication Flow
status: "To Do"
---

# Staff Portal Authentication Flow

## Description

Implement the staff portal sign-in page and endpoint. Staff authentication and provisioning are handled by the Keep Kaam
integration (Ticket 010) — this ticket covers the frontend login page and thin API wrapper the frontend consumes; the
core logic (forward token to Keep Kaam, auto-provision on permanent, deny otherwise) is specified in Ticket 010 and not
duplicated here.

**UPDATED:** No invitation/activation flow exists for staff. **Removed:** activation endpoint, activation landing page,
expired-invitation error page, invitation email, activation token security. A new employee's first successful Google
login is their only "onboarding" step — no admin action, no email, no link to click.

**NOTE:** Lo-fi designs available. Developer must prepare hi-fi designs for: staff login page and post-login
role-appropriate dashboard redirect only.

## Tasks

- [ ] **Hi-fi designs for staff auth screens** (Dev) — Prepare hi-fi from lo-fi wireframes: Staff Sign in with Google
      page; post-login redirect to role dashboard; denied-login state (probation/terminated/not found) — generic, no
      admin contact prompt
- [ ] **`POST /api/v1/auth/google/callback/staff/`** (Dev) — Thin wrapper: capture the Google access token from the
      frontend and pass it into the Keep Kaam authentication + real-time status check + auto-provisioning flow defined
      in Ticket 010. Return whatever that flow yields: 200 + JWT + profile/role, or 403 deny.
- [ ] **Frontend: staff login page** (Dev) — Implement hi-fi design. Sign in button, handle 403 denied state.
- [ ] **QA: Staff auth flow testing** (QA) — 1. Permanent employee, first login → account auto-provisioned, 200 +
      profile/role 2. Permanent employee, returning login → 200 + profile/role, no duplicate account 3.
      Probation/terminated/not found → 403 denied, no account created or modified 4. JWT in cookie only 5. Keep Kaam
      unavailable → 403 denied (fail closed), no stale access granted

## Reference Diagrams

See Ticket 010's sequence diagram for the full authentication and auto-provisioning logic. This ticket's endpoint is a
thin pass-through to that flow.

## Acceptance Criteria

| #                 | Criterion                                                                                                                                          | Verified By |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| AC1 **(UPDATED)** | A Google account Keep Kaam does not recognize as permanent gets completely denied — no access, no hints, no "contact admin" message                | QA          |
| AC2 **(UPDATED)** | An employee still on probation in Keep Kaam has no ATS account and cannot log in                                                                   | QA          |
| AC3 **(REMOVED)** | REMOVED — no separate deactivated-state check; a non-permanent status is denied the same way at login                                              | —           |
| AC4 **(REMOVED)** | REMOVED — no invitation link / 7-day expiry applies to staff                                                                                       | —           |
| AC5 **(REMOVED)** | REMOVED — no invitation codes are generated for staff                                                                                              | —           |
| AC6               | A permanent staff member who signs in with Google lands on the dashboard for their role                                                            | QA          |
| AC7               | Hi-fi designs are reviewed and approved before frontend implementation begins                                                                      | Dev + QA    |
| AC8               | The login flow behaves exactly as specified in Ticket 010                                                                                          | QA          |
| AC9 **(UPDATED)** | A permanent employee's very first Google sign-in creates their ATS account automatically and logs them in, with no admin action or activation step | QA          |
