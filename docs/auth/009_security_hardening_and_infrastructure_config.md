---
ticket_id: AUTH-009
name: Security Hardening & Infrastructure Config
status: "To Do"
---

# Security Hardening & Infrastructure Config

## Description

Implement remaining security requirements: TLS enforcement, rate limiting, and final audit of secrets, hashing, CSRF, and OAuth consent screen.

**UPDATED:** Includes verification of the service-to-service authentication mechanism (Ticket 010) used for ATS → Keep Kaam API calls.

## Tasks

- [ ] **TLS 1.2+ enforcement** (Dev) — Configure at infra/reverse proxy. All traffic via TLS 1.2+.
- [ ] **Rate limiting** (Dev) — All endpoints rate-limited. Auth endpoints (login, refresh) stricter.
- [ ] **Verify CSRF config** (Dev) — `SameSite=Strict` + Django CSRF middleware on all state-changing endpoints.
- [ ] **Verify secrets management** (Dev) — Audit: all secrets from Secrets Manager/Vault. Nothing in code/env. Includes the Keep Kaam service-to-service credential (Ticket 010).
- [ ] **Candidate OAuth consent screen** (Dev) — Google Cloud Console approval with T&C + Privacy Policy.
- [ ] **Verify Keep Kaam service-to-service auth** (Dev) **(NEW)** — Audit the API Key or agreed mechanism (Ticket 010) used to authenticate ATS's calls to Keep Kaam — confirm it's stored via Secrets Manager/Vault, rotated appropriately, and rejected/alerted on failure.


## Acceptance Criteria

| # | Criterion | Verified By |
| --- | --- | --- |
| AC1 | All connections must be encrypted — unencrypted traffic is rejected | QA |
| AC2 | Rapid repeated requests are throttled; login pages are more strictly throttled to prevent brute-force attacks | QA |
| AC3 | The candidate portal's Google sign-in consent screen is approved and shows the Terms & Conditions and Privacy Policy links | QA |
| AC4 | Session data stored in the browser cannot be read by scripts or sent to other websites | QA |
| AC5 | The staff portal's Google sign-in is restricted to the company domain only | QA |
| AC6 **(NEW)** | ATS's calls to Keep Kaam are authenticated via a securely stored service credential and fail closed if that credential is invalid or unavailable | QA |
