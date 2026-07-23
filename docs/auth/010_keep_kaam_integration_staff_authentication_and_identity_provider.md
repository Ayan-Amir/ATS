---
ticket_id: AUTH-010
name: "Keep Kaam Integration: Staff Authentication & Identity Provider"
status: "To Do"
---

# Keep Kaam Integration: Staff Authentication & Identity Provider

## Description

Integrate ATS with Keep Kaam as the employment eligibility source for internal staff. Keep Kaam remains the single source of truth for whether someone is an active permanent employee. ATS verifies Google sign-in locally (ATS OAuth app), then calls the Keep Kaam Users API with a service API key on every staff login to look up the employee by email.

If Keep Kaam reports the employee as permanent, active, and `is_active`, ATS auto-provisions the local user record on first login (default Employee role) and issues an ATS JWT session. Otherwise login is denied with no create/update. There is no invitation or activation flow.

Candidates remain fully managed within ATS. Django Admin edits roles on existing staff only; access is gated by the Keep Kaam login-time check.

## Tasks

- [ ] **Confirm Keep Kaam Users API** (Dev) — List/search by email with `X-Keep-Kaam-API-Key`; response includes `id`, `email`, `employment_type`, `employment_status`, `is_active`.
- [ ] **Service Authentication** (Dev) — ATS sends `X-Keep-Kaam-API-Key` matching Keep Kaam `KEEP_KAAM_REQUEST_API_KEY`.
- [ ] **Staff Authentication Integration** (Dev) — ATS verifies Google access token via userinfo; ATS lookups employee on Keep Kaam (no Google token forwarded to KK).
- [ ] **Real-Time Status Check & Auto-Provisioning** (Dev) — PERMANENT + ACTIVE + `is_active`: provision/link by `keep_kaam_user_id`; else 403.
- [ ] **ATS Session Management** (Dev) — Issue ATS JWT/cookies after success.
- [ ] **Staff Role Management** (Dev) — ATS roles local; new users default to Employee.
- [ ] **Error Handling** (Dev) — Fail closed if Keep Kaam unavailable or API key invalid.
- [ ] **QA Testing** (QA) — Flow, auto-provision, denials, KK outage, candidate portal unaffected.

## Reference Diagrams

### Staff Authentication via Keep Kaam Users API (distributed)

```mermaid
sequenceDiagram
    participant Staff
    participant ATS
    participant Google
    participant KeepKaam
    Staff->>ATS: Continue with Google (ATS OAuth)
    ATS->>Google: Verify access token / userinfo
    Google-->>ATS: email, name
    ATS->>KeepKaam: GET /users/?search=email + X-Keep-Kaam-API-Key
    KeepKaam-->>ATS: employee record
    alt PERMANENT, ACTIVE, is_active
        ATS->>ATS: Lookup/create by keep_kaam_user_id
        ATS-->>Staff: ATS session (JWT cookies)
    else not eligible or not found
        ATS-->>Staff: 403 denied
    end
```

## Acceptance Criteria

| # | Criterion | Verified By |
| --- | --- | --- |
| AC1 | Staff sign in with Google on ATS; eligibility confirmed via Keep Kaam Users API. | QA |
| AC2 | ATS identifies staff using `keep_kaam_user_id`. | QA |
| AC3 | ATS auto-creates a local user on first eligible login only. | QA |
| AC4 | Login denied when not in KK or not permanent/active. | QA |
| AC5 | ATS issues its own JWT/session after success. | QA |
| AC6 | ATS loads roles/permissions after authentication. | QA |
| AC7 | ATS never stores staff passwords. | QA |
| AC8 | KK failures fail closed at login. | QA |
| AC9 | Status change in KK enforced on next login. | QA |
| AC10 | Candidate auth unchanged. | QA |
| AC11 | Admin edits roles only; no manual access block for staff. | QA |
