---
title: CATS — Product Requirements Document
subtitle: Cogent Labs Applicant Tracking System
prepared_for: Sher Ali
date: 2026-06-11
prepared_by: Unaiza Waseem
source: CATS_PRD.pdf
---

# CATS — Product Requirements Document

**Cogent Labs Applicant Tracking System**

# 1. Product Outline

## Vision

Replace Cogent Labs’ fragmented recruitment stack — HireStream, Excel job cards, manual email coordination — with a single, end-to-end Applicant Tracking System. Every stakeholder, from hiring manager to external candidate, gets a clear, real-time view of the full recruitment lifecycle.

## Strategic Goals

- Eliminate manual, error-prone job card management with a structured creation-and-approval workflow.
- Give candidates full visibility into their application status through a self-service portal.
- Automate interview scheduling against real interviewer availability.
- Enable direct job distribution to LinkedIn and Instagram without leaving the platform **(V2)**.
- Surface AI-powered resume-to-job-description matching to help recruiters prioritise.
- Provide auditable, centralised candidate history and structured reporting.
- Support internal employee referrals with end-to-end pipeline visibility.

## Success Metrics

| Metric | Target |
| --- | --- |
| Candidate portal adoption | ≥ 80% of active candidates log in at least once per application |
| Stage-transition audit coverage | 100% of moves logged with actor, timestamp, and reason |
| LinkedIn/Instagram post success rate (V2) | ≥ 95% of attempted social posts succeed |
| Recruiter onboarding time | A new recruiter is productive within 1 day |

# 2. Competitive Analysis

The ATS market is mature. Four competitors set the reference points for CATS.

## Greenhouse

The enterprise benchmark: structured scorecards, detailed role permissions, and a strong integration ecosystem. Weakness: cost and complexity — over-engineered for mid-sized teams. CATS matches its scorecard depth and permission granularity without the implementation overhead.

## Lever

Combines ATS and CRM in a single product, giving recruiters a relationship-oriented view of talent pipelines. Integrates natively with LinkedIn. CATS replicates the LinkedIn distribution capability in **V2** but does not require the CRM layer in Phase 1.

## Workable

Closest SME-market competitor: quick job posting to multiple boards, AI-assisted matching, and a clean Kanban pipeline. Its scheduling is limited to calendar links rather than structured slot offers. CATS’s availability-based scheduling model is a deliberate improvement.

## BambooHR

Bundles ATS with HRIS. Integration with onboarding is its differentiator. CATS addresses onboarding document collection at the Recommend stage, but stops short of full HRIS integration in Phase 1.

## Key Differentiation for CATS

- Google SSO exclusivity across all user types — no passwords, no separate identity management.
- Staff users are invited by email after role assignment; uninvited Google accounts have zero access to the staff portal.
- Candidate portal is open via Google sign-in; candidate and staff authentication paths are explicitly separated.
- Availability-constrained scheduling: the recruiter coordinates with the candidate externally and selects the confirmed slot directly in the ATS on the candidate’s behalf.
- Inline assessment attachment — required before submission, not a separate post-apply step.
- AI match scores are visible only to recruiters; not exposed to candidates.
- Two-tier permission model: role default + individual override, recomputed on every API request.
- Admin-managed Job Card templates; Hiring Managers raise lightweight Job Opening Requests by selecting a template and specifying openings and urgency only.

# 3. User Personas

| Persona | Role | Key Pain Point | Core Need |
| --- | --- | --- | --- |
| Priya | Hiring Manager | Job requirements managed in shared Excel — no version control, no approval trail | Lightweight opening request form, clear submission status, instant notification on approval or revision |
| Aisha | Talent Acquisition Lead | Approval decisions communicated over Slack — no audit trail, no structured parameters | Queue-based approval interface, recruiter assignment, and exportable metrics including per-recruiter performance |
| Raza | Recruiter / HR | No AI triage for application volume; interview scheduling done over email | AI match scores on every card, bulk actions, and direct slot booking on candidate’s behalf |
| Tariq | Interviewer | Availability managed informally; interview requests clash with deep-work blocks | Set available windows once; the system enforces them automatically |
| Sara | External Candidate | No acknowledgement after submission; no visibility into current status | Self-service portal showing the current stage and proactive notifications on every change |
| Khalid | Employee (Referrer) | Emails HR with a referral and never hears back | Referral submission form and real-time pipeline visibility for their referral |
| Admin | Django Admin (Superuser) | Permissions managed ad hoc; no immutable record of changes; job card templates maintained in spreadsheets | Full CRUD on Job Card templates, user provisioning via email invitation, per-user permission overrides, and an immutable audit log |

# 4. User Journey

## 4.1 Login and Registration

**Actors:** All users  
**Trigger:** Any user accesses the platform for the first time or returns to log in  
**Outcome:** User authenticated, role resolved

- Staff portal and candidate portal are separate access paths with separate authentication rules.
- **STAFF PORTAL:** The Admin provisions a new staff user by assigning a role in User Management and triggering an email invitation. The invitation is sent to the user’s Gmail address and contains an activation link. Until the link is accepted, the account is in Pending state and cannot log in.
- On activation link click: user is prompted to sign in with the invited Google account. User gets redirected to their role-appropriate staff dashboard.
- Any Google account that has not been explicitly invited and role-assigned receives zero access to the staff portal — no contact-administrator message, no partial access.
- **CANDIDATE PORTAL:** The candidate portal is publicly accessible via Sign in with Google. First-time candidates are auto-created with the Candidate role on their first sign-in. No invitation required.
- Signed JWT issued in HTTP-only cookie for both paths. Sessions managed separately.

## 4.2 Admin Creates and Manages Job Card Templates

**Actors:** Admin  
**Trigger:** A new role type needs to be made available for hiring, or an existing template needs updating  
**Outcome:** Job Card template created and available for Hiring Managers to select when raising a Job Opening Request

- Admin opens the Job Card Templates module and clicks Create New Template.
- Admin fills in: Position Title (required), Department (required), Responsibilities (rich text, required), Requirements (rich text, required), Seniority Level (required), Portfolio Required toggle (off by default), Assessment Required toggle (off by default), interview round definitions (min 1 required).
- Admin saves the template. It becomes immediately available system-wide in the Hiring Manager’s template dropdown.
- Admin can edit or deactivate existing templates at any time. Deactivated templates cannot be selected for new requests but existing job cards referencing them are unaffected.

## 4.3 Hiring Manager Submits a Job Opening Request

**Actors:** Hiring Manager  
**Trigger:** A headcount need is identified for an existing role type  
**Outcome:** Job Opening Request submitted and pending Talent Acquisition Lead approval

- Hiring Manager opens the Job Opening Requests module and clicks New Request.
- Hiring Manager selects a Job Card template from the dropdown of active templates.
- Hiring Manager fills in: Number of Openings (required, integer ≥ 1), Urgency (1 being low, 3 being immediate emergency), and Assessment Details (required if Assessment Required is toggled on the selected template — including assessment description, external URL, and completion instructions for candidates).
- Hiring Manager uploads a Social Media Image (required, JPEG or PNG, max 5 MB) for LinkedIn and Instagram job upload/distribution **(V2)**. The image is previewed in the form before submission.
- Configure the scorecard for each interview round inherited from the template. For each round, the Hiring Manager defines evaluation dimensions (e.g. Technical Skill, Communication, Problem Solving), assigns a weight percentage to each dimension (must total 100% per round), and can add or remove dimensions. Each dimension will be rated 1–5 by the interviewer during the interview.
- All other fields (Responsibilities, Requirements, Seniority, interview rounds, etc.) are inherited from the selected template and shown as read-only for reference.
- Hiring Manager clicks Submit for Approval.
- System sets status to Pending Approval, logs the submission, and dispatches immediate email and in-app notification to the Talent Acquisition Lead.

## 4.4 Talent Acquisition Lead Reviews and Approves a Job Opening Request

**Actors:** Talent Acquisition Lead  
**Trigger:** TA Lead receives a job opening request approval notification  
**Outcome:** Request approved with recruitment parameters set, Recruiter assigned, and card unlocked for posting

- Open the Approval Queue and select the pending job opening request.
- Review the Hiring Manager’s request (template selected, number of openings, urgency) alongside the inherited Job Card template details.
- Fill in approval parameters: Budget/Salary Band (required), Recruitment Strategy (required), and Urgency confirmation.
- Assign a Recruiter to this job from a dropdown of active Recruiter-role users. Recruiter assignment is required before the Approve action can be submitted.
- Interviewers are not assigned at this step. After approval, the assigned Recruiter staffs each interview round with active Interviewer-role users; only assigned interviewers can be scheduled for interviews in their designated rounds.
- Click Approve. Status transitions to Approved; the assigned Recruiter and the Hiring Manager receive email and in-app notifications; immutable audit entry created; card unlocked for posting.
- Alternative: click Request Revision, add comments (required). Status set to Revision Requested; Hiring Manager notified. Immutable audit entry created.

## 4.5 Automatic Job Posting and Social Distribution on Approval (V2)

**Actors:** System (automated), Recruiter (override/edit only)  
**Trigger:** A job opening request is approved by the TA Lead  
**Outcome:** Job automatically published on the candidate portal and distributed to LinkedIn and Instagram

- Upon approval, the system automatically creates a job posting from the approved card and template. Core fields are auto-populated; confidential fields (budget, salary band) are excluded from the public posting.
- The system sets the number of open positions from the approved request and applies the default pipeline stages.
- The system marks the job as Active and logs the posting date.
- The system automatically distributes the posting to LinkedIn and Instagram using the Social Media Image uploaded by the Hiring Manager. The image is paired with auto-generated caption text derived from the job title, department, and seniority level.
- If any social distribution fails, the assigned Recruiter is notified via Brevo and in-app with a retry option.
- The assigned Recruiter can edit the public-facing job description, adjust pipeline stages, or manually re-trigger social distribution at any time after automatic posting.

## 4.6 Candidate Applies and Tracks Their Application

**Actors:** External Candidate  
**Trigger:** Candidate discovers an active job posting  
**Outcome:** Application submitted; candidate tracks status via the portal

- Browse the public job board (Next.js candidate portal) and click a role. Portfolio Required and/or Assessment Required badges shown if applicable.
- Click Apply Now and sign in via Google SSO. No registration form exists.
- Upload resume (PDF or DOCX, up to 10 MB). System parses and auto-fills form fields.
- The system runs AI matching against the job description. Match score stored on the record — visible to Recruiter only, not to the candidate.
- If Portfolio Required: enter portfolio URL. Form blocks submission without it.
- Complete remaining fields: expected salary, LinkedIn URL, optional video link, and optional Referring Employee Email (the email address of the Cogent Labs employee who referred them — system validates against active Employee accounts and links the referral if valid).
- If Assessment Required: complete the inline assessment and upload the results. Form blocks submission without the attachment.
- A candidate can apply to multiple active jobs simultaneously. Each application is independent. The Recruiter sees the candidate's full application history across all roles and decides whether to proceed on a given job or redirect.
- If the candidate has an active rejection cooldown period, the Submit button is disabled and the portal displays the date on which they will be eligible to apply again.
- When a candidate reapplies after the cooldown period expires, the system reuses their existing candidate profile (no duplicate account created). A new application record is created for the new job. The Recruiter sees the full candidate history including all previous applications, interview outcomes, scorecards, and the resume submitted with each prior application.
- Submit application. Confirmation email sent via Brevo.
- Log in to the portal at any time to check the pipeline stage and pending actions. Notified on every status change.

## 4.7 Recruiter Manages the Kanban Pipeline

**Actors:** Recruiter  
**Trigger:** Applications are received and must be triaged  
**Outcome:** Candidates organised across stages; all moves logged with full history

- Open a Kanban board for a job. Stages show as configured for that posting.
- Review candidate cards: name, AI match score, application date, and last action.
- Drag and drop to advance stages. Interview stages must be completed sequentially — a candidate cannot be moved to a later interview stage without completing the prior ones. Additional guardrails enforced: Offer Placement blocked without all scorecards; backward moves past submitted scorecards require double confirmation; Cancellation requires a free-text rejection reason followed by double confirmation.
- System records every transition: actor, timestamp, previous stage, new stage.
- Click a card for the full candidate profile: resume preview, AI match breakdown, assessment status, attachments, history timeline, and complete application history across all roles (including previous applications, scorecards, and resumes). If the candidate is flagged by the Company Blacklist, a visible warning is displayed.
- Select multiple candidates for bulk actions, such as bulk rejection with a free-text rejection reason (double confirmation required).
- Close a job by setting its status to Job Closed. The Recruiter must select a closure reason: Hired, No Need for Position, or Budget Constraint. Closing a job moves all remaining active candidates to Cancellation and logs the closure with the selected reason.

## 4.8 Assessment Flow

**Actors:** Recruiter and Candidate  
**Trigger:** Assessment Required is enabled, and a candidate opens the application form  
**Outcome:** Assessment submitted inline — no separate post-apply step required

- The recruiter pastes the external assessment URL and completion note onto the job card.
- The candidate reaches the assessment step within the application form. External link displayed inline.
- Candidate completes assessment on the external platform, returns, and uploads results or completion confirmation.
- System validates attachment before enabling the Submit button.
- On submission, the assessment status on the Kanban card shows Submitted. Recruiter reviews results at the Pool Analysis stage.

## 4.9 Interview Scheduling

**Actors:** Interviewer and Recruiter  
**Trigger:** A candidate is moved to an interview stage  
**Outcome:** Interview confirmed; Google Calendar events created; all parties notified

- Interviewer opens Availability Settings and defines available time slots, interview type preference, and daily capacity.
- Recruiter opens the candidate profile and selects the interview round.
- Recruiter views the assigned interviewer’s available slots.
- Recruiter coordinates with the candidate externally (e.g. via phone call) and selects the confirmed slot directly in the ATS on the candidate’s behalf. No slot options are sent to the candidate through the platform.
- System creates Google Calendar events for the interviewer and the candidate with a join link and round details.
- Confirmation emails sent to all parties via Brevo.
- The system sends a reminder to all parties 24 hours before the interview.

## 4.10 Interviewer Submits a Scorecard

**Actors:** Interviewer  
**Trigger:** An interview has been completed  
**Outcome:** Scorecard logged; Recruiter notified; candidate card updated

- Open the assigned interview and review the candidate’s resume in the in-app PDF preview.
- Fill the structured scorecard as configured by the Hiring Manager for this round: rate each dimension 1–5, review the auto-calculated weighted overall score, and add written notes.
- Select recommendation — ADVANCE, HOLD, or REJECT — and submit.
- System logs scorecard to candidate profile and notifies Recruiter.
- If ADVANCE and all rounds are complete, the card auto-moves to the Recommend stage; the Recruiter is notified to initiate the onboarding document request.
- If HOLD or REJECT: card stays in current stage; Recruiter notified to decide next steps.

## 4.11 Onboarding Document Collection

**Actors:** Recruiter and Candidate  
**Trigger:** Candidate card is moved to the Recommend stage  
**Outcome:** Onboarding documents uploaded; Recruiter notified and ready to issue offer

- The recruiter opens the candidate profile from the Recommend stage and clicks Request Onboarding Documents.
- System sends candidate email (via Brevo) and in-app notification listing required documents and deadline. The portal shows Pending Documents status.
- The candidate uploads each required document to the portal.
- System validates completeness, marks submission Complete, and notifies Recruiter.
- Recruiter reviews documents and proceeds to issue the offer.

## 4.12 Recruiter Issues an Offer

**Actors:** Recruiter  
**Trigger:** Candidate is in Recommend stage, and onboarding documents have been reviewed  
**Outcome:** Offer dispatched; candidate responds via portal; pipeline updated accordingly

- Click Issue Offer on the candidate profile. Offer form pre-filled with approved salary band.
- Review and finalise offer details (role, compensation, start date, conditions) and send via the ATS.
- Candidate receives in-app and email notification (via Brevo). Pipeline status updated to Offer Sent.
- The candidate can only accept or decline the offer through the candidate portal. No external acceptance mechanism.
- If Accepted: candidate is moved to Hired status. Recruiter and Hiring Manager are notified. Audit entry created.
- If Declined: Recruiter is notified. Recruiter moves the candidate to Cancellation and the candidate enters the rejection cooldown period. Audit entry created.
- If Expired (no response within the offer validity window): Recruiter is notified. Recruiter moves the candidate to Cancellation. Audit entry created.

## 4.13 Employee Submits a Referral

**Actors:** Employee  
**Trigger:** Employee identifies a candidate for an open role  
**Outcome:** Referred candidate enters the pipeline; employee receives status updates

- Log in via Google SSO (staff portal, invitation required) and open the Referral Portal.
- Select open role and submit referral: candidate name, contact details, relationship note.
- System creates a candidate profile tagged Referred and routes to the Recruiter’s referrals queue.
- Employee tracks referral status in real time via the Referral Portal.
- The system notifies the employee of every key pipeline milestone the referred candidate clears.
- Alternatively, during the application process on the candidate portal, the candidate can enter the email address of the Cogent Labs employee who referred them. The system validates the email against active Employee accounts, links the referral, and notifies the referring employee.

## 4.14 Admin Manages Individual User Permissions

**Actors:** Admin  
**Trigger:** A user needs permissions that differ from their role’s default  
**Outcome:** User permissions updated immediately; change logged in audit trail

- Open User Management, search for the target user, and open their profile.
- View assigned role, role-default permission set, and existing individual overrides.
- Click Edit Permissions. The editor shows all modules and actions in three states: Inherited, Granted, or Revoked.
- Toggle required permissions, review the effective permissions summary, and save.
- System applies changes immediately, including to active sessions; logs an immutable audit entry.
- To reset: click Reset to Role Default (double confirmation required). All individual overrides cleared; action logged.

## 4.15 Talent Acquisition Lead Reviews Recruitment Metrics

**Actors:** Talent Acquisition Lead  
**Trigger:** TA Lead needs to review hiring performance  
**Outcome:** Funnel, velocity, and recruiter performance metrics reviewed and exported

- Open the Analytics and Reports module from the main dashboard.
- View live dashboard: Active Jobs, New Applications Today, Pipeline Distribution by Stage.
- Navigate to Funnel Reports: application volume, stage conversion rates, drop-off points by job or date range.
- Review Time-to-Hire metrics by role or department.
- View source channel performance across LinkedIn, Instagram, referrals, and the direct portal.
- Navigate to the Recruiter Performance report. View per-recruiter metrics: active jobs owned, applications managed, average time-to-hire, stage conversion rates, offer acceptance rate, and open roles pending action. Filter by recruiter, department, or date range.
- Export any report as PDF.

## 4.16 Recruiter Adds a Candidate Manually

**Actors:** Recruiter, Candidate  
**Trigger:** Recruiter identifies a candidate externally and wants to process them through the ATS  
**Outcome:** Candidate profile created; candidate invited to the portal; application auto-associated on sign-up

- The Recruiter opens the Candidate Management module and clicks Add Candidate.
- Recruiter enters the candidate's details: name, email address, and selects the target job.
- System creates a pre-registered candidate profile linked to the specified job and sends an invitation to the candidate's email address via Brevo, prompting them to create a candidate portal account.
- The candidate receives the invitation, clicks the link, and signs up via Google SSO on the candidate portal.
- On sign-up, the system matches the candidate's email to the pre-registered profile and automatically associates the application with their new account.
- After sign-up and screening, the candidate completes the remaining application steps (resume upload, portfolio, assessment) through the portal. The application proceeds through the normal pipeline.

## 4.17 Admin Manages Company Blacklist

**Actors:** Admin, Recruiter  
**Trigger:** A policy decision requires blocking or flagging candidates from specific companies  
**Outcome:** Candidates from blacklisted companies are automatically flagged on application

- Admin opens System Settings and navigates to the Company Blacklist module.
- Admin adds company names to the blacklist. The blacklist is a maintained list of company names that trigger a flag.
- When a candidate submits an application, the system checks the candidate's parsed work history (from the resume) against the blacklist.
- If any previous employer matches a blacklisted company, the application is automatically flagged with a visible warning on the Kanban card and candidate profile.
- The Recruiter reviews the flag and decides whether to proceed with or cancel the application. The flag is informational — it does not automatically reject the candidate.

# 5. Functional Requirements

## Authentication and Registration

| ID | Requirement |
| --- | --- |
| FR-AUTH-01 | The staff portal and candidate portal are separate access paths with separate authentication rules. A single Google account cannot span both portals unless explicitly provisioned for both. |
| FR-AUTH-02 | Staff accounts are provisioned by Admin via email invitation. Admin assigns a role and triggers an invitation to the staff member’s Gmail address. The invitation contains a time-limited activation link. Until the link is accepted, the account is in Pending state and the user cannot log in. |
| FR-AUTH-03 | On activation: the staff user signs in with their invited Google account. A signed JWT is issued in an HTTP-only, SameSite cookie. The user is redirected to their role-appropriate dashboard. |
| FR-AUTH-04 | Any Google account that has not been explicitly invited and role-assigned receives zero access to the staff portal. No partial access, no contact-administrator message — access is simply denied. |
| FR-AUTH-05 | The candidate portal is publicly accessible via Sign in with Google. First-time candidates are auto-created with the Candidate role. No invitation is required. JWT issued in HTTP-only cookie. |
| FR-AUTH-06 | JWT tokens are stored in HTTP-only, SameSite=Strict cookies. No tokens stored in localStorage or sessionStorage. |

## Permission Model

| ID | Requirement |
| --- | --- |
| FR-PERM-01 | Two-tier permission model: role-default permission set applied to all users of a role; individual overrides (Granted or Revoked) configurable per user by Admin. |
| FR-PERM-02 | Effective permission set recomputed on every API request. Changes are applied immediately to active sessions. |
| FR-PERM-03 | All permission changes produce an immutable audit log entry. |

## Job Card Templates (Admin)

| ID | Requirement |
| --- | --- |
| FR-JOBCARD-00 | Admin can create, edit, and deactivate Job Card templates. Each template defines: Position Title, Department, Responsibilities, Requirements, Seniority Level, Portfolio Required toggle, Assessment Required toggle, and interview round definitions. Templates are available system-wide for Hiring Managers to select when raising a Job Opening Request. Deactivated templates are hidden from the selection dropdown but existing job cards referencing them are unaffected. |

## Job Opening Request Workflow

| ID | Requirement |
| --- | --- |
| FR-JOBCARD-01 | Hiring Managers raise a Job Opening Request by selecting an active Job Card template and specifying: Number of Openings (integer ≥ 1), Urgency (Urgent / Standard / Pipeline), Social Media Image (required, JPEG or PNG, max 5 MB) for use in LinkedIn and Instagram job distribution (V2) and Assessment Details (required if Assessment Required is toggled on the template — including assessment description, external URL, and completion instructions) and Scorecard Configuration per interview round (evaluation dimensions with percentage weights, must total 100% per round; each dimension rated 1–5 by the interviewer). All role-definition fields are inherited from the template and are read-only on the request form. |
| FR-JOBCARD-02 | Submitted Job Opening Requests enter Pending Approval status. TA Lead receives immediate email (via Brevo) and in-app notification. |
| FR-JOBCARD-03 | TA Lead can Approve (adding Budget/Salary Band, Recruitment Strategy, and Urgency confirmation) or Request Revision with comments. Both actions produce immutable audit entries. |
| FR-JOBCARD-04 | During the Approve action, the TA Lead must assign a Recruiter to the job from a dropdown of active Recruiter-role users. The Approve button is disabled until a Recruiter is selected. The assigned Recruiter is stored against the job card, notified immediately, and is the default owner of all pipeline actions for that job. |
| FR-JOBCARD-04a | After approval, the assigned Recruiter assigns one or more Interviewers to each interview round from a dropdown of active Interviewer-role users. The TA Lead does not assign Interviewers. Only assigned Interviewers are available for scheduling in their designated rounds. |
| FR-JOBCARD-05 | During Job Opening Request creation, the Hiring Manager configures the scorecard for each interview round defined in the selected template. Configuration includes: adding, removing, and naming evaluation dimensions per round, and assigning a weight percentage to each dimension. Weights within each round must total 100%. The configured scorecard is stored against the job opening and used by interviewers for all candidates in that job's pipeline. The scorecard configuration is locked after the request is approved and cannot be edited without a new revision cycle. |

## Job Posting and Distribution

| ID | Requirement |
| --- | --- |
| FR-POST-01 | Upon approval by the TA Lead, the system automatically creates and publishes a job posting from the approved card and template. Core fields are auto-populated; confidential fields are excluded from the public posting. The assigned Recruiter can edit the posting after publication. |
| FR-POST-02 | Recruiter can configure per-job pipeline stages (add, rename, reorder, remove). Minimum: one active stage plus Offer Placement and Cancellation terminal stages. |
| FR-POST-03 (V2) | Upon automatic publication, the system distributes the posting to LinkedIn and Instagram via their respective APIs, using the Hiring Manager's uploaded Social Media Image and an auto-generated caption. If the Recruiter edits the posting after publication, they can also replace the Social Media Image and re-trigger distribution. |

## Application and AI Matching

| ID | Requirement |
| --- | --- |
| FR-APPLY-01 | The candidate portal displays active job postings with Portfolio Required and Assessment Required badges where applicable. |
| FR-APPLY-02 | Application form accepts resume upload (PDF or DOCX, up to 10 MB). System parses and auto-fills form fields. |
| FR-APPLY-03 | AI matching runs automatically on submission. Match score and breakdown stored on the application record — visible to Recruiter only, not to the candidate. |
| FR-APPLY-04 | If Portfolio Required: portfolio URL is mandatory; form blocks submission without it. |
| FR-APPLY-05 | If Assessment Required: assessment link displayed inline. The candidate must upload the results before Submit is enabled. |
| FR-APPLY-06 | The system sends a confirmation email to the candidate on successful submission via Brevo. |
| FR-APPLY-07 | The candidate portal shows the current pipeline stage and pending actions. Every status change triggers an email (via Brevo) and an in-app notification. |
| FR-APPLY-08 | A candidate who has been rejected at any pipeline stage for any role is blocked from submitting new applications for a configurable cooldown period. The default cooldown is 6 months from the date of rejection. The block applies across all open roles platform-wide. The Admin can adjust the cooldown period globally from System Settings. The candidate portal displays a clear message showing the date on which the candidate will be eligible to apply again. |
| FR-APPLY-09 | When a candidate reapplies after the cooldown period expires, the system reuses their existing candidate profile. A new application record is created. The system does not create a duplicate candidate account. The Recruiter sees the candidate's full history — all previous applications, interview outcomes, scorecards, and the resume submitted with each prior application. |
| FR-APPLY-10 | A candidate can apply to multiple active jobs simultaneously. Each application is independent and progresses through its own pipeline. The Recruiter has full visibility of the candidate's concurrent applications across all roles and decides whether to proceed on each. |
| FR-APPLY-11 | The candidate's full application history — including all previous and concurrent applications, stages reached, scorecards, interview outcomes, and rejection reasons — is visible to the Recruiter at all times on the candidate profile. |
| FR-APPLY-12 | The application form includes an optional Referring Employee Email field. If provided, the system validates the email against active Employee accounts. If valid, the system links the application as a referral and notifies the referring employee. |

## Kanban Pipeline

| ID | Requirement |
| --- | --- |
| FR-KANBAN-01 | The Kanban board displays all candidate cards per job by pipeline stage. Each card shows: name, AI match score, application date, last action, and a blacklist flag if applicable. |
| FR-KANBAN-02 | Stage guardrails: (a) Interview stages must be completed sequentially — a candidate cannot skip to a later interview stage without completing the prior ones; (b) Offer Placement is blocked unless all scorecard rounds are submitted; (c) backward move past submitted scorecard requires double confirmation; (d) Cancellation requires a free-text rejection reason entered by the Recruiter followed by double confirmation. |
| FR-KANBAN-03 | Every stage transition logged: actor, timestamp, previous stage, new stage. |
| FR-KANBAN-04 | Recruiter can perform bulk actions on selected candidates (e.g. bulk rejection with a free-text rejection reason). Bulk destructive actions require double confirmation. |
| FR-KANBAN-05 | Recruiter can close a job by setting its status to Job Closed. The Recruiter must select a closure reason from: Hired, No Need for Position, or Budget Constraint. Closing a job moves all remaining active candidates to Cancellation, logs the closure with the selected reason, and removes the job from the candidate portal. |

## Assessment

| ID | Requirement |
| --- | --- |
| FR-ASSESS-01 | Assessment link and completion note stored on the job card, surfaced inline on the application form. No separate share step after application. |
| FR-ASSESS-02 | Assessment status is visible on the Kanban card from the moment the application enters the pipeline. |

## Interview Scheduling

| ID | Requirement |
| --- | --- |
| FR-SCHED-01 | The interviewer defines available time slots, interview type preference (HR or Technical), and daily capacity. Only interviewers manage their own availability. |
| FR-SCHED-02 | The recruiter coordinates with the candidate externally (e.g. via phone call) and selects the confirmed interview slot directly in the ATS on the candidate’s behalf. No slot options are sent to the candidate through the platform. |
| FR-SCHED-03 | On slot selection by the recruiter, the system creates Google Calendar events for the interviewer and the candidate with the join link and round details. |
| FR-SCHED-04 | The system sends a reminder to all parties 24 hours before the interview via Brevo. |

## Scorecards

| ID | Requirement |
| --- | --- |
| FR-SCORE-01 | Interviewer submits a structured scorecard per round using the dimensions and weights configured by the Hiring Manager at job opening request time. Each dimension is rated 1–5. The overall numeric score is auto-calculated as the weighted average. The interviewer adds written notes and selects a recommendation (ADVANCE / HOLD / REJECT). |
| FR-SCORE-02 | If ADVANCE and all rounds are complete, the system automatically moves the candidate to the Recommend stage and notifies the Recruiter. |
| FR-SCORE-03 | If HOLD or REJECT: card stays in current stage; Recruiter notified to decide next steps. |

## Onboarding Document Collection

| ID | Requirement |
| --- | --- |
| FR-ONBOARD-01 | Recruiter triggers the onboarding document request from the Recommend stage. The system sends the candidate an email (via Brevo) and an in-app notification with the required documents list and deadline. |
| FR-ONBOARD-02 | Candidate uploads documents on the portal. System validates completeness and notifies Recruiter. |

## Offer

| ID | Requirement |
| --- | --- |
| FR-OFFER-01 | The recruiter issues an offer based on the candidate’s profile. Offer form pre-filled with approved salary band. Offer dispatched via ATS; pipeline status updated to Offer Sent; action logged. |
| FR-OFFER-02 | The candidate can only accept or decline the offer through the candidate portal. No external acceptance mechanism. |
| FR-OFFER-03 | If Accepted: candidate is moved to Hired status. Recruiter and Hiring Manager are notified. Audit entry created. |
| FR-OFFER-04 | If Declined: Recruiter is notified. Recruiter moves the candidate to Cancellation. The candidate enters the rejection cooldown period. Audit entry created. |
| FR-OFFER-05 | If Expired (no response within the offer validity window): Recruiter is notified via email and in-app notification. Recruiter moves the candidate to Cancellation. Audit entry created. |

## Referrals

| ID | Requirement |
| --- | --- |
| FR-REFERRAL-01 | Employee portal supports referral submission: candidate name, contact details, and relationship note. System creates a Referred-tagged candidate profile and routes to the assigned Recruiter’s referrals queue. |
| FR-REFERRAL-02 | Employee receives real-time pipeline visibility and milestone notifications for their referred candidate. |
| FR-REFERRAL-03 | The candidate application form includes an optional Referring Employee Email field. If provided, the system validates the email against active Employee accounts. If valid, the application is tagged as Referred, linked to the employee, and the employee is notified. This allows candidate-initiated referral linking in addition to employee-initiated referral submission. |

## Analytics and Reporting

| ID | Requirement |
| --- | --- |
| FR-REPORT-01 | The analytics module provides: live dashboard (Active Jobs, New Applications Today, Pipeline Distribution), Funnel Reports (volume, conversion, drop-off), Time-to-Hire metrics, and source channel performance. |
| FR-REPORT-02 | Reports are exportable as PDF. |
| FR-REPORT-03 | The analytics module provides a Recruiter Performance report, accessible to the TA Lead only, showing per-recruiter metrics: number of active jobs owned, total applications managed, average time-to-hire, stage conversion rates, offer acceptance rate, and number of open roles pending action. Report is filterable by recruiter, department, and date range, and exportable as PDF. |

## Recruiter-Initiated Candidate

| ID | Requirement |
| --- | --- |
| FR-RECRUIT-01 | Recruiter can manually add a candidate by entering their name, email address, and selecting a target job. The system creates a pre-registered candidate profile linked to the specified job. |
| FR-RECRUIT-02 | The system sends an invitation to the candidate’s email via Brevo, prompting them to create a candidate portal account. |
| FR-RECRUIT-03 | On candidate sign-up via Google SSO, the system matches the candidate’s email to the pre-registered profile and automatically associates the application with their account. The candidate then completes the remaining application steps (resume upload, portfolio, assessment) through the portal. |

## Company Blacklist

| ID | Requirement |
| --- | --- |
| FR-BLACKLIST-01 | Admin can maintain a Company Blacklist in System Settings. The blacklist is a list of company names. |
| FR-BLACKLIST-02 | When a candidate submits an application, the system checks the candidate’s parsed work history (from the resume) against the Company Blacklist. If any previous employer matches a blacklisted company, the application is flagged with a visible warning on the Kanban card and candidate profile. |
| FR-BLACKLIST-03 | The blacklist flag is informational only. The Recruiter reviews the flag and decides whether to proceed with or cancel the application. The flag does not trigger automatic rejection. |

## Audit

| ID | Requirement |
| --- | --- |
| FR-AUDIT-01 | Every action on candidates, job cards, approvals, offers, permissions, and Job Card templates produces an immutable, timestamped audit log entry with actor identity. |

# 6. Non-Functional Requirements

| ID | Category | Requirement |
| --- | --- | --- |
| NFR-PERF-01 | Performance | Kanban board with up to 500 candidates loads in under 2 seconds |
| NFR-PERF-02 | Performance | Pipeline stage mutations return success in under 150 ms |
| NFR-PERF-03 | Performance | 12-month reports are generated and downloaded within 10 seconds |
| NFR-SEC-01 | Security | Resume and document uploads stored in private cloud storage; access via time-limited signed URLs only |
| NFR-SEC-02 | Security | All sessions via Google OAuth 2.0 and JWT; HTTP-only, SameSite=Strict cookies; no passwords stored; TLS 1.2+ enforced |
| NFR-SEC-03 | Security | Every endpoint validates the user’s effective permission set before processing any request |
| NFR-SEC-04 | Security | Permission overrides stored in a dedicated table; effective permission set recomputed on every request |
| NFR-UX-01 | Usability | Double confirmation required for all destructive actions: a first confirmation dialog followed by a second explicit confirmation step (e.g. a second distinct confirm button or typing a confirmation phrase) before the action is executed |
| NFR-AUDIT-01 | Audit | Every action produces an immutable timestamped log entry with the actor identity |
| NFR-NOTIF-01 | Notifications | All key status transitions trigger both Brevo transactional email and in-app push notifications simultaneously |
| NFR-SCALE-01 | Scalability | The system supports concurrent use by all internal roles without degradation at the performance targets above |
| NFR-AVAIL-01 | Availability | Separate staging and production environments; automated rollback on failed deployments |

# 7. Technical Requirements

| ID | Category | Technology / Requirement |
| --- | --- | --- |
| TECH-FE-01 | Staff Frontend | React 18+ SPA for the staff portal (Kanban, admin, TA Lead views); utility-first CSS (Tailwind); global state management for session, pipeline, and permission context |
| TECH-FE-02 | Candidate Frontend | Next.js for the candidate-facing portal (public job board, application form, candidate status portal); server-side rendering for SEO and performance |
| TECH-FE-03 | Auth Client | Google OAuth 2.0 client on both portals; Sign in with Google is the sole login entry point for both. Staff portal requires a valid invitation; candidate portal auto-creates on first sign-in |
| TECH-BE-01 | Backend | Django REST API — sole backend service. Handles all ATS logic: core API, admin workflows, permission enforcement, resume parsing, AI matching orchestration, file processing, and all async operations via Celery. No FastAPI. |
| TECH-BE-02 | Auth Middleware | Server-side Google OAuth 2.0 token verification; JWT in HTTP-only SameSite=Strict cookies; effective permission set validated on every endpoint; staff and candidate token paths handled separately |
| TECH-BE-03 | Background Jobs | Distributed task queue (Celery + Redis) for async operations: email dispatch via Brevo, Google Calendar event creation, AI resume matching, report generation; scheduled tasks for automated reminders and cooldown enforcement |
| TECH-BE-04 | File Processing | Server-side PDF/DOCX upload handling (up to 10 MB) and image upload handling for social media assets (JPEG/PNG, up to 5 MB) via Django; text extraction from resumes prior to AI matching |
| TECH-DB-01 | Primary Database | PostgreSQL 15+; JSONB columns for scorecard dimensions, AI match breakdowns, and per-job pipeline stage definitions; full-text search indexes for candidate and job lookup |
| TECH-DB-02 | Cache / Queue | Redis for session token cache and Celery task queue broker |
| TECH-INT-01 | Authentication | Google OAuth 2.0 for all users including external candidates; Google brand verification required before public production deployment |
| TECH-INT-02 | Calendar | Google Calendar API for interview event creation, updates, and cancellation (Phase 1 only) |
| TECH-INT-03 | Job Distribution (V2) | LinkedIn API and Instagram API for direct job posting from within the ATS |
| TECH-INT-04 | AI Matching | Third-party LLM API (OpenAI recommended pending DPA sign-off; Google Vertex AI as fallback); provider-agnostic adapter layer in Django; called via Celery background task |
| TECH-INT-05 | File Storage | Private cloud object storage (AWS S3 or GCS) for all uploads; access via time-limited signed URLs only |
| TECH-INT-06 | Email | Brevo (transactional email) for all candidate and internal notifications. All email dispatch handled asynchronously via Celery. |
| TECH-INF-01 | Hosting / CI/CD | Containerised deployment (Docker + Kubernetes); separate staging and production environments; automated CI/CD on code merge |
| TECH-INF-02 | Security / Monitoring | TLS 1.2+ on all traffic; rate limiting on all API routes; secrets manager (AWS Secrets Manager or HashiCorp Vault); centralised logging, APM, and alerting |

# 8. Architectural Diagram

```mermaid
graph TB
  subgraph CLIENT[CLIENT LAYER]
    StaffApp[Staff Portal - React 18 SPA - Kanban / Admin / TA Lead views]
    CandPortal[Candidate Portal - Next.js - Public Board / Application / Status]
  end
  subgraph AUTH[AUTHENTICATION - Separate paths]
    GoogleOAuth[Google OAuth 2.0]
    StaffInvite[Email Invitation - Brevo - Activation Link]
    JWT[JWT - HTTP-only SameSite=Strict Cookie]
  end
  subgraph GATEWAY[API GATEWAY]
    GW[API Gateway - Traefik / Nginx]
  end
  subgraph BACKEND[DJANGO BACKEND - sole backend service]
    Django[Django REST API - ATS Logic / Permissions / File Processing / AI Orchestration / Resume Parsing]
    Celery[Celery Workers - Email via Brevo / Calendar Events / AI Matching / Reports / Reminders / Cooldown Enforcement]
    Redis[Redis - Task Queue Broker / Session Cache]
  end
  subgraph AI[AI LAYER]
    LLM[LLM API - OpenAI primary / Vertex AI fallback - adapter pattern in Django]
  end
  subgraph DATA[DATA LAYER]
    Postgres[PostgreSQL 15+ - JSONB: Scorecards / AI Scores / Pipeline Stages / Cooldown Records]
  end
  subgraph STORAGE[FILE STORAGE]
    S3[AWS S3 or GCS - Private - Signed URL Access]
  end
  subgraph INTEGRATIONS[EXTERNAL INTEGRATIONS]
    Brevo[Brevo - Transactional Email]
    GCal[Google Calendar API - Interview Events]
    subgraph INTEGRATIONS_V2[V2]
      LinkedIn[LinkedIn API - Job Upload / Distribution]
      Instagram[Instagram API - Job Upload / Distribution]
    end
  end
  StaffApp --> GoogleOAuth
  CandPortal --> GoogleOAuth
  StaffInvite --> GoogleOAuth
  GoogleOAuth --> JWT
  JWT --> GW
  GW --> Django
  Django --> Postgres
  Django --> Redis
  Django --> S3
  Django --> LinkedIn
  Django --> Instagram
  Django --> Celery
  Celery --> Redis
  Celery --> Brevo
  Celery --> GCal
  Celery --> LLM
  LLM --> Postgres
```

