---
ticket_id: JC-007
name: Point-in-time audit snapshots for live-referenced job card content
status: "To Do"
---

# Point-in-time audit snapshots for live-referenced job card content

## Description

Job card content stays live-referenced to Keep Kaam (edits show up immediately everywhere), but the audit log must still capture exactly what the content was at each key decision point, since the audit log itself must stay immutable.


## Tasks

- [ ] **Build a snapshot table separate from the live display model** (Dev) — Captures actual field values, not just "content changed" (ADR-007).
- [ ] **Snapshot at Approve** (Dev) — Store job card content as it was at the moment of TA Lead approval (ADR-007).
- [ ] **Snapshot at Offer** (Dev) — Store job card content as it was at the moment an offer is issued (ADR-007).
- [ ] **Snapshot at Job Closed** (Dev) — Store job card content as it was at closure (ADR-007).
- [ ] **Confirm public posting stays fully live (no snapshot for candidate view)** (Dev) — Candidate portal always shows current content, even for past applications — this ticket only covers the internal audit log, not candidate-facing behavior (ADR-008, ADR-011).
- [ ] **QA: Audit snapshots vs live display** (QA) — 1. Edit the underlying Keep Kaam job card after approval — job card display updates immediately, but the audit entry for the approval still shows the content as it was at that moment. 2. Same check at Offer and Job Closed. 3. Candidate portal view remains fully live, verified separately in JC-008 (ADR-007).

## Acceptance Criteria

| # | Criterion | Verified By |
| --- | --- | --- |
| AC1 | Looking back at the audit history for a job, you can see exactly what the job details said at the moment it was approved, offered, or closed — even if the job card has since changed. | Manual test |
| AC2 | The current job card always shows today's content, regardless of what the audit history says about the past. | Manual test |
