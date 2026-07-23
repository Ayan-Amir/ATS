---
ticket_id: JC-005
name: Recruiter can reassign interviewers per round after approval
status: "To Do"
---

# Recruiter can reassign interviewers per round after approval

## Description

Interviewer staffing is owned by the Recruiter. After approval, the Recruiter assigns an interviewer to each round and can reassign per round afterward if someone becomes unavailable. The TA Lead does not assign interviewers.


## Tasks

- [ ] **Add "Reassign Interviewer" action for Recruiter** (Dev) — Scoped per round; available any time after approval (ADR-009).
- [ ] **Revoke previous interviewer's scheduling access on reassignment** (Dev) — Only the newly-assigned interviewer can be scheduled for that round afterward (ADR-009).
- [ ] **Log reassignment to audit trail** (Dev) — Actor, timestamp, previous interviewer, new interviewer (ADR-009).
- [ ] **QA: Interviewer reassignment** (QA) — 1. Recruiter reassigns an interviewer on a round; the previously assigned interviewer loses scheduling access to that round. 2. Newly assigned interviewer can be scheduled. 3. Audit log shows who changed what and when (ADR-009).

## Acceptance Criteria

| # | Criterion | Verified By |
| --- | --- | --- |
| AC1 | A Recruiter can swap out an interviewer for a specific round without needing the TA Lead to redo approval. | Manual test |
| AC2 | Once swapped, only the newly assigned interviewer can be scheduled for that round. | Manual test |
