---
ticket_id: AUTH-006
name: Per-Request Authentication & Authorization Middleware
status: "To Do"
---

# Per-Request Authentication & Authorization Middleware

## Description

Implement the per-request authentication and authorization middleware. Database-validated JWT — not stateless. Every request checks PostgreSQL for `is_active`, session validity (`active_jti`), and computes effective permissions.

## Tasks

- [ ] **JWT signature & expiry validation** (Dev) — Extract JWT from HTTP-only cookie. Verify signature and expiry. Invalid/expired → 401.
- [ ] **Database `is_active` check** (Dev) — Load user from PostgreSQL every request. `is_active=false` → 401 immediately regardless of JWT expiry.
- [ ] **`active_jti` session validation** (Dev) — Compare request jti vs stored `active_jti`. Mismatch → 401.
- [ ] **Effective permission computation** (Dev) — Group permissions + individual overrides. Revoke override beats group grant. Recomputed every request.
- [ ] **Endpoint permission check** (Dev) — Every endpoint checks effective permissions. Missing → 403.
- [ ] **QA: Middleware testing** (QA) — 1. Invalid/expired JWT → 401 2. `is_active=false` → 401 3. JTI mismatch → 401 4. Permission change in Admin → immediate effect 5. Missing permission → 403 6. Matches diagram exactly


## Reference Diagrams

### Per-Request Auth Flow

```mermaid
flowchart TD
  R[Incoming request with JWT cookie] --> V{JWT valid signature + exp?}
  V -->|No| E401[401 Unauthorized]
  V -->|Yes| DB[(Load user from PostgreSQL)]
  DB --> A{is_active?}
  A -->|No| E401
  A -->|Yes| J{jti == active_jti?}
  J -->|No| E401
  J -->|Yes| P[Compute effective permissions]
  P --> Q{Permission for endpoint?}
  Q -->|No| E403[403 Forbidden]
  Q -->|Yes| OK[Handle request]
```

## Acceptance Criteria

| # | Criterion | Verified By |
| --- | --- | --- |
| AC1 | An expired or tampered session is immediately rejected | QA |
| AC2 | The moment a user is deactivated, their very next action is blocked | QA |
| AC3 | A session from an old device/browser is rejected after signing in elsewhere | QA |
| AC4 | When an admin changes a user's permissions, the change takes effect instantly — no logout or refresh needed | QA |
| AC5 | If a user doesn't have permission for an action, they are denied access | QA |
| AC6 | The request validation flow behaves exactly as shown in the Per-Request Auth reference diagram | QA |
