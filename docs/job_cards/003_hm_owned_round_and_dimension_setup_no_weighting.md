---
ticket_id: JC-003
name: Hiring Manager defines interview rounds and dimensions (unweighted)
status: "To Do"
---

# Hiring Manager defines interview rounds and dimensions (unweighted)

## Description

The Hiring Manager defines interview round structure directly on the Job Opening Request, plus named evaluation dimensions per round (ADR-002, ADR-003, ADR-018). Interviewers rate each dimension 1–5 during the round (JC-009); dimensions are not weighted.

## Tasks

- [ ] **Build round definition UI** (Dev) — HM adds one or more rounds (name, order) directly on the request (ADR-018).
- [ ] **Build dimension config UI per round** (Dev) — HM adds/removes named dimensions per round (ADR-002, ADR-003).
- [ ] **Store dimension list for use in scorecards later** (Dev) — Persist dimension names per round for interviewer scorecards (ADR-002).
- [ ] **QA: Rounds and dimensions** (QA) — 1. HM can add/reorder/remove rounds freely. 2. HM can add/remove dimensions per round. 3. Configured rounds and dimensions save with the request (ADR-002, ADR-003, ADR-018).

## Acceptance Criteria

| # | Criterion | Verified By |
| --- | --- | --- |
| AC1 | The Hiring Manager sets up interview rounds themselves for every request — there's no template supplying this. | Manual test |
| AC2 | The Hiring Manager can name what will be evaluated in each round. | Manual test |
