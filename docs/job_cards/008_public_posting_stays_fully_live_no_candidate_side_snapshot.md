---
ticket_id: JC-008
name: Public posting and candidate application stay fully live
status: "To Do"
---

# Public posting and candidate application stay fully live

## Description

If the underlying job card changes after a posting is public, the candidate portal reflects the change immediately — including for candidates viewing a past application. No copy of the description is stored per-application.


## Tasks

- [ ] **Ensure public posting reads live content, not a copy taken at publish time** (Dev) — Confidential fields (budget, salary band) still excluded per existing §4.5 behavior (ADR-008).
- [ ] **Do not store a per-application description snapshot** (Dev) — Candidate's past-application view always shows the current live posting (ADR-011).
- [ ] **Add a small disclosure note to the candidate portal** (Dev) — e.g. "Job details may be updated after you apply" (ADR-011).
- [ ] **QA: Live candidate posting** (QA) — 1. Edit a job's description after a candidate has applied — candidate's application detail view shows the new description, not what they originally saw. 2. Disclosure note is visible on the application/posting view (ADR-008, ADR-011).

## Acceptance Criteria

| # | Criterion | Verified By |
| --- | --- | --- |
| AC1 | A candidate always sees the current version of a job posting, even when looking at an application they submitted in the past. | Manual test |
| AC2 | The candidate portal tells candidates that job details can change after they apply. | Manual test |
