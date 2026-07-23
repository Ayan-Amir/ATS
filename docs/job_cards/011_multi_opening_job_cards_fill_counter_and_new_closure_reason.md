---
ticket_id: JC-011
name: Multi-opening job card fill tracking and partial-fill closure
status: "To Do"
---

# Multi-opening job card fill tracking and partial-fill closure

## Description

A job card with multiple openings is one unit that stays Active until all openings are filled or it's closed early. Add a fill counter and a new closure reason for closing early with only some openings filled.


## Tasks

- [ ] **Add openings-filled counter to job card** (Dev) — e.g. "2 of 3 filled"; visible on job view and Kanban header (ADR-010).
- [ ] **Keep job card Active until fully filled or manually closed** (Dev) — Each hire increments the counter; job doesn't auto-close on the first hire if openings > 1 (ADR-010).
- [ ] **Add "Partially Filled — Closing Early" closure reason** (Dev) — Fourth option alongside existing Hired / No Need for Position / Budget Constraint (ADR-013).
- [ ] **Closing with any reason moves remaining active candidates to Cancellation** (Dev) — Applies to all 4 closure reasons (PRD §4.7, ADR-013).
- [ ] **QA: Multi-opening fill and closure** (QA) — 1. Job card with 3 openings stays Active after 1 hire, counter shows "1 of 3 filled." 2. Recruiter can close early and select "Partially Filled — Closing Early." 3. Closing moves remaining candidates to Cancellation regardless of reason chosen (ADR-010, ADR-013).

## Acceptance Criteria

| # | Criterion | Verified By |
| --- | --- | --- |
| AC1 | A job requesting multiple openings shows how many have been filled so far and stays open until they're all filled or someone closes it early. | Manual test |
| AC2 | A Recruiter closing a job with only some openings filled can pick a closure reason that reflects that, distinct from "Hired." | Manual test |
