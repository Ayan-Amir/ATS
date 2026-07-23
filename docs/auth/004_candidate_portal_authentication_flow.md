---
ticket_id: AUTH-004
name: Candidate Portal Authentication Flow
status: "To Do"
---

# Candidate Portal Authentication Flow

## Description

Implement the candidate portal sign-in endpoint with domain blocking, staff cross-check, auto-registration, and rejection cooldown passthrough.

**NOTE:** Lo-fi designs available. Developer must prepare hi-fi designs for: candidate login page, domain block error (403), staff cross-check error, and rejection cooldown status view.

## Tasks

- [ ] **Hi-fi designs for candidate auth** (Dev) — Prepare hi-fi from lo-fi: Candidate Sign in with Google page; domain block 403 — "Cogent Labs employees cannot access the candidate portal. Use the staff portal."; staff cross-check 403 — "This account is registered as a staff member"; rejection cooldown status view
- [ ] **`POST /api/v1/auth/google/callback/candidate/`** (Dev) — Verify token → `@cogentlabs.co`: 403 domain block, no account (ADR-007) → non-Cogent: check staff table, if match: 403 staff registered (ADR-001) → exists: load → new: auto-create Candidate → JWT, `active_jti`, cookies, 200.
- [ ] **Domain block guard** (Dev) — Reject `@cogentlabs.co` before account creation. Primary guard. 403 with message.
- [ ] **Staff cross-check guard** (Dev) — Secondary safety net: non-Cogent matching active staff → 403.
- [ ] **Candidate auto-creation** (Dev) — First-time non-Cogent, non-staff → auto-create with Candidate Django Group.
- [ ] **Rejection cooldown passthrough** (Dev) — Cooldown candidates CAN sign in, see status. Cooldown blocks applications, not auth.
- [ ] **Frontend: candidate login page** (Dev) — Implement hi-fi. Sign in, domain block error, staff error, cooldown view.
- [ ] **QA: Candidate auth testing** (QA) — 1. New non-Cogent → auto-create, 200 2. Returning → existing, new JWT 3. `@cogentlabs.co` → 403, NO account 4. Non-Cogent matching staff → 403 5. Cooldown → can sign in, sees status 6. Cross-portal blocked 7. Matches diagram


## Reference Diagrams

### Candidate Sign-in Flow

```mermaid
flowchart TD
  A[Candidate clicks Sign in with Google] --> B[Google OAuth consent]
  B --> C[Frontend POST /api/v1/auth/google/callback/candidate/]
  C --> D{Google token valid?}
  D -->|No| E401a[401 / reject]
  D -->|Yes| F{Email @cogentlabs.co?}
  F -->|Yes| E403a[403 Domain block ADR-007]
  F -->|No| G{Active staff account?}
  G -->|Yes| E403b[403 Staff registered ADR-001]
  G -->|No| H{Candidate exists?}
  H -->|No| I[Create user + Candidate role]
  H -->|Yes| J[Load existing account]
  I --> K[Issue JWT, set active_jti]
  J --> K
  K --> L[Set HTTP-only SameSite cookies]
  L --> M[200 + user profile]
```

## Acceptance Criteria

| # | Criterion | Verified By |
| --- | --- | --- |
| AC1 | Cogent employees trying the candidate portal see "Use the staff portal" and no account is created for them | QA |
| AC2 | A personal email that's already registered as staff is blocked from the candidate portal | QA |
| AC3 | A first-time candidate gets an account created automatically when they sign in | QA |
| AC4 | A returning candidate signs in and picks up where they left off | QA |
| AC5 | Candidates on a rejection cooldown can still sign in and see their cooldown status, but cannot submit new applications | QA |
| AC6 | The same Google account cannot be used on both the staff and candidate portals | QA |
| AC7 | Hi-fi designs are reviewed and approved before frontend implementation begins | Dev + QA |
| AC8 | The login flow behaves exactly as shown in the Candidate Sign-in reference diagram | QA |
