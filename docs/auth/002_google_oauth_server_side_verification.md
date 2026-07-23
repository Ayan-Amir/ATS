---
ticket_id: AUTH-002
name: Google OAuth 2.0 Server-Side Verification
status: "To Do"
---

# Google OAuth 2.0 Server-Side Verification

## Description

Implement the shared server-side Google OAuth 2.0 token verification layer and JWT issuance utility used by both portals. Staff and candidate callback endpoints (Tickets 003, 004) depend on this.

**UPDATED:** This ticket's local token-verification path now applies only to the Candidate portal. The Staff portal (Ticket 010) does not verify the Google token locally — ATS forwards it to Keep Kaam, which performs verification and returns identity/employment status. The JWT issuance utility below is still shared by both portals, since ATS issues its own session for staff after Keep Kaam succeeds.

**NOTE:** Lo-fi designs available. No UI screens for this ticket — backend service layer.

## Tasks

- [ ] **Google token verification service** (Dev) — Server-side verification of Google ID tokens for the **Candidate** portal. Validate: signature, audience (match OAuth client ID), issuer (`accounts.google.com`), expiry. Use Google's official library. **NOT** used for the Staff portal — see Ticket 010.
- [ ] **Nonce validation** (Dev) — Single-use, time-bound nonce to prevent replay attacks (**Candidate** portal).
- [ ] **Separate OAuth client configs** (Dev) — Staff: domain-restricted, no public brand verification, token forwarded to Keep Kaam rather than verified locally. Candidate: Google Cloud Console consent screen with T&C and Privacy Policy, verified locally.
- [ ] **JWT issuance utility** (Dev) — Signed JWTs with user ID, email, role, portal type, jti. HTTP-only `SameSite=Strict` cookies. Access + refresh in separate cookies. Never localStorage/sessionStorage/body. Shared by both portals — issued for staff after Keep Kaam confirms identity/status, and for candidates after local verification.
- [ ] **Separate staff/candidate token paths** (Dev) — **UPDATED:** Staff path forwards the token to Keep Kaam (Ticket 010) and never verifies it locally. Candidate path verifies locally as originally designed. The two paths no longer share verification logic, only the JWT issuance utility.
- [ ] **Secrets management** (Dev) — OAuth client secret, JWT signing key from AWS Secrets Manager / Vault. Never in code or committed env files.
- [ ] **QA: OAuth verification testing** (QA) — Candidate: valid token → accepted; invalid/expired → 401; wrong audience → 401; reused nonce → rejected; JWTs only in cookies (both portals); Staff path does not perform local verification — confirmed forwarded to Keep Kaam instead **(NEW)**; no secrets in code/env


## Acceptance Criteria

| # | Criterion | Verified By |
| --- | --- | --- |
| AC1 **(UPDATED)** | Every **candidate** Google login is verified locally to be genuine, meant for our app, not expired, and not a reused attempt. Staff Google logins are verified by Keep Kaam instead (Ticket 010). | QA |
| AC2 | A previously used Google login token cannot be reused to sign in again (**Candidate** portal) | QA |
| AC3 | Login sessions are stored securely in the browser and cannot be read or stolen by scripts | QA |
| AC4 | Staff and candidate portals use separate Google sign-in setups | QA |
| AC5 | All sensitive keys and passwords are stored in a secure vault, never in the codebase | QA |
