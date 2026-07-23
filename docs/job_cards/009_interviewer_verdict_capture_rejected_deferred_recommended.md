---
ticket_id: JC-009
name: Interviewer verdict capture per round
status: "To Do"
---

# Interviewer verdict capture per round

## Description

At the end of each round, the interviewer records a verdict — Rejected, Deferred, or Recommended — as the substantive outcome. The 1–5 dimension ratings are still collected and averaged, but shown only as supporting detail alongside the verdict, not used to calculate any outcome.


## Tasks

- [ ] **Add Verdict field to scorecard submission** (Dev) — One of: Rejected / Deferred / Recommended. Required before scorecard can be submitted (ADR-005).
- [ ] **Build 1–5 dimension rating inputs** (Dev) — Per dimension defined in JC-003 (ADR-002, ADR-005).
- [ ] **Compute and display round average alongside verdict** (Dev) — Simple average of dimension ratings, labeled clearly as supporting detail — not a decision (ADR-005).
- [ ] **Remove any logic treating the average as the decision** (Dev) — No formula anywhere determines outcome from the average (ADR-005).
- [ ] **QA: Verdict and scorecard** (QA) — 1. Interviewer cannot submit a scorecard without selecting a verdict. 2. Round average displays next to the verdict, clearly labeled as reference-only. 3. No feature anywhere derives a decision purely from the numeric average (ADR-005).

## Acceptance Criteria

| # | Criterion | Verified By |
| --- | --- | --- |
| AC1 | After an interview round, the interviewer records whether they'd reject, defer, or recommend the candidate. | Manual test |
| AC2 | The numeric rating average is shown as helpful context, but never decides the outcome by itself. | Manual test |
