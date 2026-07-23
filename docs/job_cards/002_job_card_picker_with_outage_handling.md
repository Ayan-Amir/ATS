---
ticket_id: JC-002
name: Job card picker with outage handling
status: "To Do"
---

# Job card picker with outage handling

## Description

Build a picker that lists live Keep Kaam job cards for the Hiring Manager to select from. Block request creation entirely if Keep Kaam can't be reached.


## Tasks

- [ ] **Build job card picker UI** (Dev) — Shows title, department, description preview from Keep Kaam (ADR-014).
- [ ] **Wire outage error state** (Dev) — Exact message: "Unable to load job cards from Keep Kaam right now — please try again shortly." Blocks Submit entirely, no fallback list (ADR-016).
- [ ] **Read-only display of picked job card content** (Dev) — Responsibilities, Requirements, Seniority shown read-only, sourced from Keep Kaam (ADR-014, ADR-015).
- [ ] **QA: Picker and outage behavior** (QA) — 1. Picker shows current Keep Kaam job cards. 2. Simulated outage shows the exact error message and blocks the New Request flow — no request can be started. 3. Picked job card's content displays read-only (ADR-016).

## Reference Diagrams

### New Request — job card picker flow

```mermaid
flowchart TD
    A[Hiring Manager opens New Request] --> B[Call Keep Kaam for job card list]
    B --> C{Keep Kaam reachable?}
    C -->|Yes| D[Show job card list]
    D --> E[HM selects a job card]
    E --> F[Continue to round/dimension setup]
    C -->|No| G["Show error: Unable to load job cards from Keep Kaam right now — please try again shortly"]
    G --> H[Block request creation]
```

## Acceptance Criteria

| # | Criterion | Verified By |
| --- | --- | --- |
| AC1 | A Hiring Manager picks a job card from a live list supplied by Keep Kaam, not a CATS-managed list. | Manual test |
| AC2 | If Keep Kaam is down, the Hiring Manager sees a clear message telling them it's a Keep Kaam issue, and cannot create a new request until it's back. | Manual test |
