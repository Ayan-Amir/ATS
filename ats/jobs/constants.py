from django.db import models


class RequestStatus(models.TextChoices):
    DRAFT = "DRAFT", "Draft"
    PENDING_APPROVAL = "PENDING_APPROVAL", "Pending Approval"
    REVISION_REQUESTED = "REVISION_REQUESTED", "Revision Requested"
    APPROVED = "APPROVED", "Approved"
    POSTED = "POSTED", "Posted"
    CLOSED = "CLOSED", "Closed"


class UrgencyLevel(models.TextChoices):
    LOW = "LOW", "Low"
    MEDIUM = "MEDIUM", "Medium"
    HIGH = "HIGH", "High"


class EmploymentType(models.TextChoices):
    FULL_TIME = "FULL_TIME", "Full-time"
    PART_TIME = "PART_TIME", "Part-time"
    CONTRACT = "CONTRACT", "Contract"


class ReasonForHiring(models.TextChoices):
    NEW_HEADCOUNT = "NEW_HEADCOUNT", "New headcount"
    REPLACEMENT = "REPLACEMENT", "Replacement"


class ClosureReason(models.TextChoices):
    HIRED = "HIRED", "Hired"
    NO_NEED = "NO_NEED", "No Need for Position"
    BUDGET_CONSTRAINT = "BUDGET_CONSTRAINT", "Budget Constraint"
    PARTIALLY_FILLED_CLOSING_EARLY = "PARTIALLY_FILLED_CLOSING_EARLY", "Partially Filled — Closing Early"


class Verdict(models.TextChoices):
    REJECTED = "REJECTED", "Rejected"
    DEFERRED = "DEFERRED", "Deferred"
    RECOMMENDED = "RECOMMENDED", "Recommended"


class AuditEventType(models.TextChoices):
    CREATED = "CREATED", "Created"
    SUBMITTED = "SUBMITTED", "Submitted for approval"
    APPROVED = "APPROVED", "Approved"
    REVISION_REQUESTED = "REVISION_REQUESTED", "Revision Requested"
    RESUBMITTED = "RESUBMITTED", "Resubmitted"
    MANAGER_EDITED = "MANAGER_EDITED", "Edited by TA Manager"
    INTERVIEWER_REASSIGNED = "INTERVIEWER_REASSIGNED", "Interviewer Reassigned"
    STAGE_TRANSITION = "STAGE_TRANSITION", "Stage Transition"
    SCORECARD_SUBMITTED = "SCORECARD_SUBMITTED", "Scorecard Submitted"
    CLOSED = "CLOSED", "Closed"
    SNAPSHOT_TAKEN = "SNAPSHOT_TAKEN", "Snapshot Taken"


class ApplicationQuestionType(models.TextChoices):
    TEXT = "TEXT", "Text"
    DROPDOWN = "DROPDOWN", "Dropdown"
    DATE = "DATE", "Date"


class QuestionRequirement(models.TextChoices):
    OPTIONAL = "OPTIONAL", "Optional"
    MANDATORY = "MANDATORY", "Mandatory"


class PostingVisibility(models.TextChoices):
    INTERNAL = "INTERNAL", "Internal"
    EXTERNAL = "EXTERNAL", "External"


class HiringWorkflow(models.TextChoices):
    STANDARD = "STANDARD", "Standard Hiring Workflow"
    FAST_TRACK = "FAST_TRACK", "Fast-Track Hiring Workflow"
    EXECUTIVE = "EXECUTIVE", "Executive Hiring Workflow"


class ConfirmationEmail(models.TextChoices):
    DEFAULT = "DEFAULT", "Default Confirmation Email"
    EXECUTIVE = "EXECUTIVE", "Executive Confirmation Email"
    NONE = "NONE", "No Confirmation Email"


class SnapshotMoment(models.TextChoices):
    APPROVE = "APPROVE", "Approve"
    OFFER = "OFFER", "Offer"
    CLOSED = "CLOSED", "Job Closed"
