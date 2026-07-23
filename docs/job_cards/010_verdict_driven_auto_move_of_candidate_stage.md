---
ticket_id: JC-010
name: Verdict-driven auto-move of candidate stage
status: "To Do"
---

# Verdict-driven auto-move of candidate stage

## Description

A "Rejected" verdict automatically moves the candidate to Cancellation. A "Recommended" verdict automatically moves the candidate to the next interview round, or to Offer if given on the last round. A "Deferred" verdict does not move the candidate — the Recruiter decides manually.


## Tasks

- [ ] **Auto-move to Cancellation on Rejected** (Dev) — Triggered the moment the single assigned interviewer submits a Rejected verdict for that round (ADR-006).
- [ ] **Auto-move to next round on Recommended** (Dev) — If not the last round, candidate advances to the next interview round automatically (ADR-006).
- [ ] **Auto-move to Offer on Recommended at last round** (Dev) — If Recommended is given on the final round, candidate advances directly to Offer (ADR-006).
- [ ] **No auto-move on Deferred** (Dev) — Candidate stays in their current stage; surfaced on the Kanban card for the Recruiter to act on (ADR-006).
- [ ] **Log auto-moves as system-actioned transitions** (Dev) — Actor = System, triggered by interviewer verdict; still records previous stage, new stage, timestamp per existing audit rule (ADR-006, PRD §4.7).
- [ ] **Surface verdict on Kanban candidate card** (Dev) — Visible alongside existing card info (name, AI match score, application date, last action) (ADR-006).
- [ ] **QA: Verdict-driven stage moves** (QA) — 1. Interviewer marks a candidate Rejected — candidate automatically appears in Cancellation. 2. Interviewer marks a candidate Recommended on a non-final round — candidate automatically appears in the next round. 3. Interviewer marks a candidate Recommended on the final round — candidate automatically appears in Offer. 4. Interviewer marks a candidate Deferred — candidate stays in place, verdict visible on the card (ADR-006).

## Acceptance Criteria

| # | Criterion | Verified By |
| --- | --- | --- |
| AC1 | A "Rejected" verdict moves the candidate to Cancellation without the Recruiter needing to do anything. | Manual test |
| AC2 | A "Recommended" verdict moves the candidate forward automatically — to the next round, or to Offer if it was the last round. | Manual test |
| AC3 | A "Deferred" verdict leaves the candidate where they are until the Recruiter decides what to do. | Manual test |
