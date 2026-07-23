---
ticket_id: JC-004
name: TA Lead approval flow updated for Keep Kaam job cards
status: "To Do"
---

# TA Lead approval flow updated for Keep Kaam job cards

## Description

The approval screen shows the Keep Kaam job card plus HM-defined rounds, alongside Budget/Salary Band, Recruitment Strategy, and Recruiter assignment. The TA Lead does not assign interviewers — the Recruiter staffs each round after approval (JC-005).


## Tasks

- [ ] **Build Approval Queue detail view** (Dev) — Show Keep Kaam job card content + HM-defined rounds/dimensions (ADR-014, ADR-018).
- [ ] **Build approval fields** (Dev) — Budget/Salary Band (required), Recruitment Strategy (required), Urgency confirmation, Recruiter assignment (required before Approve) (PRD §4.4).
- [ ] **Build Approve / Request Revision actions** (Dev) — Approve unlocks for posting; Request Revision requires comments, sets status Revision Requested (PRD §4.4).
- [ ] **QA: Approval queue** (QA) — 1. Approval Queue shows Keep Kaam content correctly. 2. Recruiter assignment required before Approve. 3. No interviewer fields on the approval screen — interviewers are staffed by the Recruiter post-approval (PRD §4.4, JC-005).

## Acceptance Criteria

| # | Criterion | Verified By |
| --- | --- | --- |
| AC1 | The TA Lead can review and approve a request, seeing job details sourced from Keep Kaam. | Manual test |
