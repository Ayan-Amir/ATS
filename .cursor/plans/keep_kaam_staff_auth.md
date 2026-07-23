---
name: Keep Kaam staff auth
overview: >-
  Distributed staff login: ATS verifies Google with its own OAuth app, calls Keep Kaam stage Users API with
  X-Keep-Kaam-API-Key, gates on PERMANENT+ACTIVE employees, auto-provisions ATS users, issues ATS JWT cookies.
  Removes invite/activation. Both keep-kaam-backend and cogent-ats in one delivery.
status: ready-for-implementation
todos:
  - id: kk-api-key-list
    content: "KK: IsAuthenticatedOrKeepKaamAPIKey on GET /api/v1/users/; fix UserRetrieveUpdateAPIView permissions"
    status: pending
  - id: kk-tests
    content: "KK: API-key list GET tests (skills: unit-test-auth-permissions, api-permissions-security)"
    status: pending
  - id: ats-model-migration
    content: "ATS: keep_kaam_user_id; drop invite fields (skills: schema-design, migration-safety)"
    status: pending
  - id: ats-keep-kaam-client
    content: "ATS: KEEP_KAAM_* + keep_kaam_client (skills: base-integration-client, safe-external-calls)"
    status: pending
  - id: ats-staff-login-flow
    content: "ATS: staff_auth + staff login view (skills: authentication-system, api-business-logic-placement)"
    status: pending
  - id: ats-remove-invite
    content: "ATS: remove activate, admin invite, adapter invite-first 403"
    status: pending
  - id: frontend-cleanup
    content: "FE: remove activate; 403 UX (skills: auth-session, routing-navigation, ui-states)"
    status: pending
  - id: tests-qa
    content: "ATS staff login tests + QA checklist"
    status: pending
  - id: docs-auth-010
    content: "Rewrite AUTH-010 for Users API + API key flow"
    status: pending
isProject: false
---

# Keep Kaam–gated staff login (distributed)

**Plan location:** `cogent-ats/.cursor/plans/keep_kaam_staff_auth.md`  
**Status:** Ready for implementation — say **execute the plan** to start coding.

## Summary

Replace staff **invite → activate → Google** with **Google → Keep Kaam employee check → ATS session**.

- **Browser:** Google (ATS OAuth app only) + ATS API.
- **ATS backend:** Google userinfo, then Keep Kaam `GET /api/v1/users/?search=…` with **`X-Keep-Kaam-API-Key`**.
- **Keep Kaam stage:** `https://keep-kaam-stage.cogentlabs.co.uk/api/v1`

## Decisions locked in

| Topic | Decision |
| --- | --- |
| ATS ↔ KK integration | Distributed HTTPS; API key on Users API — **not** `POST /users/login/google` |
| Google OAuth | **Separate** ATS vs Keep Kaam client ID/secrets; KK never sees Google token |
| KK service auth | `KEEP_KAAM_REQUEST_API_KEY` on KK; same value as ATS `KEEP_KAAM_API_KEY` |
| Eligibility | `employment_type=PERMANENT`, `employment_status=ACTIVE`, `is_active=true` |
| Deny behavior | Generic 403; fail closed if KK errors / ambiguous email match |
| Delivery | Both repos in one effort |
| Coding standards | Read mapped skills under `.cursor/skills/` before each todo; follow `ponytail-lazy-senior-dev` + `AGENTS.md` |

## Implementation order and todos

| Step | Todo ID | Repo |
| --- | --- | --- |
| 1 | `kk-api-key-list` | keep-kaam-backend |
| 2 | `kk-tests` | keep-kaam-backend |
| 3 | `ats-keep-kaam-client` | cogent-ats |
| 4 | `ats-model-migration` | cogent-ats |
| 5 | `ats-staff-login-flow` | cogent-ats |
| 6 | `ats-remove-invite` | cogent-ats |
| 7 | `frontend-cleanup` | cogent-ats |
| 8 | `tests-qa` | cogent-ats |
| 9 | `docs-auth-010` | cogent-ats |
| — | Stage smoke test | ops (shared secret + one KK employee) |

---

## Cursor skills (read before coding)

Paths relative to `cogent-ats/`.

### Keep Kaam — mirror ATS skill patterns

| Todo | Skills |
| --- | --- |
| `kk-api-key-list` | `.cursor/skills/backend/api-permissions-security/SKILL.md` |
| `kk-tests` | `.cursor/skills/backend/unit-test-auth-permissions/SKILL.md` |

**KK code touchpoints:**

- Add `IsAuthenticatedOrKeepKaamAPIKey` in `keep_kaam/core/permissions.py` (OR: logged-in user **or** valid API key).
- `UserListCreateAPIView`: `GET` → new permission; `POST` → unchanged.
- `UserRetrieveUpdateAPIView`: fix `get_permissions()` (do not `return permissions.append(...)`).

### ATS backend

| Todo | Skills |
| --- | --- |
| `ats-keep-kaam-client` | `base-integration-client`, `safe-external-calls`, `resilience-patterns` |
| `ats-model-migration` | `schema-design`, `django-constraints-indexing`, `migration-safety` |
| `ats-staff-login-flow` | `authentication-system`, `api-business-logic-placement`, `api-create-modify`, `api-endpoint-design`, `api-serialization-validation`, `django-logging` |
| `ats-remove-invite` | `api-business-logic-placement` |
| `tests-qa` | `unit-test-api-foundation`, `unit-test-auth-permissions`, `unit-test-mocking-side-effects` |

### ATS frontend

| Todo | Skills |
| --- | --- |
| `frontend-cleanup` | `authentication-session-management`, `api-integration`, `routing-navigation`, `ui-states`, `centralized-messages`, `type-definitions`, `custom-hooks`, `named-event-handlers` |

### Cross-cutting

`.cursor/skills/ponytail-lazy-senior-dev/SKILL.md` — minimum diff, no new deps unless required.

---

## Architecture

### Authentication layers

| Hop | Mechanism |
| --- | --- |
| Staff → Google | ATS staff OAuth (`VITE_GOOGLE_STAFF_CLIENT_ID`, `STAFF_GOOGLE_*`) |
| ATS → Google | `GET https://www.googleapis.com/oauth2/v3/userinfo` |
| ATS → Keep Kaam | `X-Keep-Kaam-API-Key` on `GET /api/v1/users/` |

### Out of scope

- Shared Google credentials with Keep Kaam
- Keep Kaam JWT in browser
- Forwarding Google token to KK
- Periodic KK sync between logins

### Flow

```mermaid
sequenceDiagram
    participant Staff
    participant ATS_FE as ATS_Frontend
    participant ATS_BE as ATS_Backend
    participant Google
    participant KK as KeepKaam

    Staff->>ATS_FE: Sign in with Google
    ATS_FE->>Google: OAuth ATS app
    Google-->>ATS_FE: access_token
    ATS_FE->>ATS_BE: POST auth/google/staff accessToken
    ATS_BE->>Google: userinfo
    ATS_BE->>KK: GET users search email plus API key
    alt eligible
        ATS_BE->>ATS_BE: provision keep_kaam_user_id
        ATS_BE-->>ATS_FE: 200 JWT cookies
    else deny
        ATS_BE-->>ATS_FE: 403
    end
```

**Email lookup:** `?search=` then **exact** email match; 0 or >1 → deny.

---

## Keep Kaam (`keep-kaam-backend`)

### Done

- `KEEP_KAAM_REQUEST_API_KEY`, `HasKeepKaamRequestAPIKey`

### Build (`kk-api-key-list`, `kk-tests`)

1. Composite permission for integrator OR user JWT on list GET.
2. Fix retrieve view permissions bug.
3. Tests: valid key → 200 list; bad/missing key → denied.

**ATS lookup URL:** `GET {base}/users/?search={email}`

---

## ATS (`cogent-ats`)

### Settings (`ats-keep-kaam-client`)

`config/settings/base.py`:

- `KEEP_KAAM_API_BASE_URL` — stage URL above
- `KEEP_KAAM_API_KEY` — matches KK secret

Document in env example if the repo has one (do not commit secrets).

### Client (`cogentats/users/integrations/keep_kaam_client.py`)

- `lookup_employee_by_email(email) -> dict | None`
- Header `X-Keep-Kaam-API-Key`, timeout, typed errors for fail-closed

### Model (`ats-model-migration`)

- Add `keep_kaam_user_id` (unique string, KK `id`)
- Remove `staff_onboarding_status`, `invitation_token`

### Staff auth (`ats-staff-login-flow`)

`cogentats/users/services/staff_auth.py`:

- `verify_staff_google_access_token` — reuse userinfo pattern from `google_adapters.py` + staff domain
- `assert_keep_kaam_eligible` — PERMANENT / ACTIVE / `is_active`
- `provision_staff_from_keep_kaam` — `get_or_create` by `keep_kaam_user_id`, `GROUP_EMPLOYEE` on create

`StaffGoogleSocialLoginView`: custom view (not allauth invite path); body `accessToken`; `finalize_login`.

### Remove invite (`ats-remove-invite`)

- `ActivateView`, `auth/activate/`, admin invite + Brevo staff email
- `CogentSocialAccountAdapter` staff “invite first” no longer applies to new flow
- Admin `change_form.html` if invite-only UI

### Frontend (`frontend-cleanup`)

- Remove `/activate`, `StaffActivate`, `useStaffActivate`, activate mutation
- Generic 403 on staff login; drop `staffOnboardingStatus` from types if removed from API

### Legacy users

Optional `keep_kaam_user_id` backfill; otherwise first eligible login provisions.

---

## Documentation (`docs-auth-010`)

Rewrite `docs/auth/010_keep_kaam_integration_staff_authentication_and_identity_provider.md`:

- Description: eligibility via Users API + API key; Google verified on ATS only
- Diagram: sequence above (not `login/google`)
- AC1: sign in on ATS; eligibility via KK Users API

Also aligns with `docs/auth/003_*`, `docs/auth/001_*`.

---

## Stage environment

| Service | Variable |
| --- | --- |
| Keep Kaam | `KEEP_KAAM_REQUEST_API_KEY` |
| ATS | `KEEP_KAAM_API_BASE_URL`, `KEEP_KAAM_API_KEY`, `STAFF_GOOGLE_*`, `VITE_GOOGLE_STAFF_CLIENT_ID` |

---

## QA checklist (`tests-qa`)

1. First login — permanent KK employee → Employee role, cookies, `/me`
2. Second login — same user, no duplicate
3. Not in KK → 403, no row
4. Probation / INACTIVE → 403
5. Bad API key / KK down → 403 fail closed
6. Candidate portal + domain rules unchanged (AUTH-004)

---

## Key files

| Repo | File |
| --- | --- |
| KK | `keep_kaam/core/permissions.py`, `keep_kaam/users/api/v1/views.py`, `keep_kaam/users/tests.py` |
| ATS | `config/settings/base.py`, `cogentats/users/integrations/keep_kaam_client.py`, `users/services/staff_auth.py`, `users/api/v1/views.py`, `users/models.py`, `users/admin.py`, `users/adapter.py` |
| ATS FE | `frontend/src/routes/*`, `useStaffAuthMutations.ts`, staff login components |
| ATS docs | `docs/auth/010_*.md` |
