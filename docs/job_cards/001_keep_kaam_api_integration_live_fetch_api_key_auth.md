---
ticket_id: JC-001
name: Keep Kaam API integration — live fetch, API key auth
status: "To Do"
---

# Keep Kaam API integration — live fetch, API key auth

## Description

CATS needs to call Keep Kaam's API on demand to retrieve the list of existing job cards a Hiring Manager can pick from. No caching or sync job — every read is live.


## Tasks

- [ ] **Build/rotate plan for the API key; server-side Keep Kaam API client** (Dev) — Store the API key/secret server-side only (never sent to browser); read from secrets manager/env, not hardcoded (ADR-015).
- [ ] **Implement "list job cards" call** (Dev) — Called live when HM opens the job card picker — no CATS-side cache (ADR-015).
- [ ] **Implement timeout + error surfacing** (Dev) — Surface a distinguishable "Keep Kaam unavailable" error state to the caller (consumed by JC-002) (ADR-016).
- [ ] **QA: Keep Kaam list integration** (QA) — 1. Job card list call returns Keep Kaam's current data, not a cached copy. 2. API key is never visible in browser network tab/devtools. 3. Simulated Keep Kaam timeout produces the distinct error state, not a generic 500 (ADR-015, ADR-016).

## Acceptance Criteria

| # | Criterion | Verified By |
| --- | --- | --- |
| AC1 | The list of job cards shown to a Hiring Manager always reflects Keep Kaam's current data at the moment they open the picker. | Manual test |
| AC2 | The connection secret used to talk to Keep Kaam is never exposed to anyone using the product. | Code review |
| AC3 | If Keep Kaam cannot be reached, the system knows this is a Keep Kaam problem specifically (not a generic failure). | Manual test |
