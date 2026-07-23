---
ticket_id: JC-006
name: Revision Requested loop — uncapped, fields persist
status: "To Do"
---

# Revision Requested loop — uncapped, fields persist

## Description

When a TA Lead requests revision, the Hiring Manager edits the same request and resubmits — it can loop indefinitely, and any approval-stage fields the TA Lead already filled in are kept, not cleared.


## Tasks

- [ ] **Ensure revision reuses the same request record** (Dev) — No new request object created on resubmission (ADR-004).
- [ ] **Persist TA Lead's already-filled approval fields across the loop** (Dev) — Recruiter assignment and Budget/Salary Band survive a revision cycle (ADR-004).
- [ ] **Allow unlimited Revision Requested ↔ Pending Approval cycles** (Dev) — No cap; no escalation mechanism needed for V1 (ADR-012).
- [ ] **Log every revision cycle to the audit trail** (Dev) — Comment, editor, timestamp, before/after snapshot — schema must support an unbounded number of entries per request (ADR-004, ADR-012).
- [ ] **QA: Revision loop** (QA) — 1. Requesting revision twice in a row on the same request works with no cap. 2. Fields the TA Lead already filled in before requesting revision are still present after the HM resubmits. 3. Audit log shows every cycle, not just the first and last (ADR-004, ADR-012).

## Reference Diagrams

### Revision Requested loop

```mermaid
flowchart TD
    A[TA Lead: Request Revision + comment] --> B[Status: Revision Requested]
    B --> C[Hiring Manager edits same request]
    C --> D[Hiring Manager resubmits]
    D --> E[Status: Pending Approval]
    E --> F{TA Lead approves?}
    F -->|Yes| G[Status: Approved]
    F -->|No, needs more changes| A
```

## Acceptance Criteria

| # | Criterion | Verified By |
| --- | --- | --- |
| AC1 | A request can bounce between the Hiring Manager and TA Lead as many times as needed. | Manual test |
| AC2 | Approval details the TA Lead already entered aren't lost when they send a request back for changes. | Manual test |
