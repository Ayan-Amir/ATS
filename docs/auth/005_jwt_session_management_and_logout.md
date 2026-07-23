---
ticket_id: AUTH-005
name: JWT Session Management & Logout
status: "To Do"
---

# JWT Session Management & Logout

## Description

Implement the complete JWT session lifecycle using `djangorestframework-simplejwt`: token config, refresh flow, single-session enforcement via `active_jti`, logout, and frontend 401 handling.

**NOTE:** No new UI screens — session management is backend + existing login redirect on 401.

## Tasks

- [ ] **Configure `djangorestframework-simplejwt`** (Dev) — Access TTL: 24h. Refresh TTL: 30d. HTTP-only `SameSite=Strict` cookies (separate). Never localStorage/sessionStorage.
- [ ] **`POST /api/v1/auth/refresh/`** (Dev) — Validate refresh cookie. Check `is_active` vs PostgreSQL. New access token + new jti. Update `active_jti`. Deactivated → 401.
- [ ] **Single-session enforcement** (Dev) — New sign-in: store jti as `active_jti`. Per-request: compare jti vs `active_jti`. Mismatch → 401.
- [ ] **`POST /api/v1/auth/logout/`** (Dev) — Clear `active_jti`. Clear both JWT cookies. Return success.
- [ ] **Frontend 401 handling** (Dev) — Redirect to login on any 401. No WebSocket notification.
- [ ] **CSRF protection** (Dev) — `SameSite=Strict` (baseline) + Django CSRF middleware (defense-in-depth) on all state-changing endpoints.
- [ ] **QA: Session testing** (QA) — 1. Access expires 24h → refresh needed 2. Refresh within 30d → new token 3. Refresh deactivated → 401 4. Second device → first 401 5. Logout → cleared, 401 after 6. Frontend → login on 401 7. CSRF active on state-changing


## Acceptance Criteria

| # | Criterion | Verified By |
| --- | --- | --- |
| AC1 | A user's login session lasts 24 hours before a silent refresh; after 30 days of inactivity they must sign in again | QA |
| AC2 | A deactivated user's session cannot be refreshed — they are locked out | QA |
| AC3 | Signing in on a new device immediately logs the user out of the old one | QA |
| AC4 | After logging out, the user is fully signed out and any further action requires a fresh login | QA |
| AC5 | When a session expires or is invalidated, the user is automatically sent to the login page | QA |
| AC6 | All actions that change data are protected against cross-site forgery attacks | QA |
