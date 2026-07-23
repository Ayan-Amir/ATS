from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django_extensions.db.models import TimeStampedModel
from simple_history.models import HistoricalRecords

from ats.jobs.constants import (
    ApplicationQuestionType,
    AuditEventType,
    ClosureReason,
    ConfirmationEmail,
    EmploymentType,
    HiringWorkflow,
    PostingVisibility,
    QuestionRequirement,
    ReasonForHiring,
    RequestStatus,
    SnapshotMoment,
    UrgencyLevel,
    Verdict,
)


class JobOpeningRequest(TimeStampedModel):
    """A Hiring Manager's request for a job opening.

    Number of openings and confidential fields (budget/salary band) are
    CATS-side.
    """

    hiring_manager = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="job_requests_as_hm",
        help_text="Hiring Manager who raised this requisition.",
    )
    title = models.CharField(
        max_length=255,
        help_text="Job title.",
    )
    description = models.TextField(
        blank=True,
        default="",
        help_text="Job description.",
    )
    department = models.CharField(
        max_length=255,
        blank=True,
        default="",
        help_text="Department the role belongs to.",
    )
    employment_type = models.CharField(
        max_length=20,
        choices=EmploymentType.choices,
        default=EmploymentType.FULL_TIME,
        help_text="Employment type for the role.",
    )
    reason_for_hiring = models.CharField(
        max_length=20,
        choices=ReasonForHiring.choices,
        default=ReasonForHiring.NEW_HEADCOUNT,
        help_text="Why this role is being hired for.",
    )
    years_of_experience = models.CharField(
        max_length=100,
        blank=True,
        default="",
        help_text="Years of experience required, free text (e.g. '3-5 years').",
    )
    number_of_openings = models.PositiveIntegerField(
        default=1,
        help_text="How many people to hire for this opening.",
    )
    openings_filled = models.PositiveIntegerField(
        default=0,
        help_text="Hires recorded so far; auto-incremented when recruiter marks hired.",
    )
    urgency = models.CharField(
        max_length=10,
        choices=UrgencyLevel.choices,
        default=UrgencyLevel.MEDIUM,
        help_text="Priority for TA and recruiting.",
    )
    budget_min = models.PositiveIntegerField(
        null=True,
        blank=True,
        help_text="Minimum budget for this role. Settable only by users with budget management permission.",
    )
    budget_max = models.PositiveIntegerField(
        null=True,
        blank=True,
        help_text="Maximum budget for this role. Settable only by users with budget management permission.",
    )
    status = models.CharField(
        max_length=20,
        choices=RequestStatus.choices,
        default=RequestStatus.DRAFT,
        help_text="Workflow state. Prefer API actions (submit, approve, close) over manual edits.",
    )

    # Approval-stage fields (filled by TA Manager; persist across revision cycles).
    budget_salary_band = models.CharField(
        max_length=255,
        blank=True,
        default="",
        help_text="Confidential. Set by TA on approve; never exposed on public job postings.",
    )
    recruitment_strategy = models.TextField(
        blank=True,
        default="",
        help_text="TA recruiting notes; kept across revision cycles.",
    )
    recruiter = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="job_requests_as_recruiter",
        help_text="Assigned when TA approves the request.",
    )
    approved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="job_requests_approved",
        help_text="TA Manager who approved the request.",
    )
    approved_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="Timestamp of TA approval.",
    )

    # Closure.
    closure_reason = models.CharField(
        max_length=40,
        choices=ClosureReason.choices,
        null=True,
        blank=True,
        help_text="Why the job was closed.",
    )
    closed_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="When the job was closed.",
    )

    assessment_enabled = models.BooleanField(
        default=False,
        help_text="Whether candidates complete an optional take-home or online assessment.",
    )
    assessment_description = models.TextField(
        blank=True,
        default="",
        help_text="What the assessment evaluates.",
    )
    assessment_url = models.URLField(
        max_length=500,
        blank=True,
        default="",
        help_text="External assessment link for candidates.",
    )
    assessment_instructions = models.TextField(
        blank=True,
        default="",
        help_text="Completion instructions shown to candidates.",
    )

    # Job posting (TA Manager job-request settings).
    referral_reward_enabled = models.BooleanField(
        default=False,
        help_text="Whether employees earn a referral reward for this role.",
    )
    posting_visibility = models.CharField(
        max_length=8,
        choices=PostingVisibility.choices,
        default=PostingVisibility.INTERNAL,
        help_text="Whether the posting is shown internally or on the public careers site.",
    )
    hiring_workflow = models.CharField(
        max_length=16,
        choices=HiringWorkflow.choices,
        default=HiringWorkflow.STANDARD,
        help_text="Hiring workflow applied to applicants for this role.",
    )
    confirmation_email = models.CharField(
        max_length=16,
        choices=ConfirmationEmail.choices,
        default=ConfirmationEmail.DEFAULT,
        help_text="Confirmation email template sent to applicants.",
    )
    display_priority = models.PositiveIntegerField(
        default=1,
        help_text="Ordering weight for the posting on listing pages (lower shows first).",
    )
    cover_image = models.ForeignKey(
        "core.Image",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="job_request_covers",
        help_text="Cover image shown on the job posting.",
    )

    history = HistoricalRecords()

    class Meta(TimeStampedModel.Meta):
        ordering = ["-created"]
        indexes = [models.Index(fields=["status"])]
        permissions = [
            (
                "delete_job_audit_trail",
                "Can delete a job's append-only audit events and snapshots",
            ),
        ]

    def __str__(self):
        return f"{self.title} ({self.get_status_display()})"

    @property
    def is_fully_filled(self) -> bool:
        return self.openings_filled >= self.number_of_openings


class InterviewRound(TimeStampedModel):
    """An HM-defined interview round on a request (ADR-018)."""

    request = models.ForeignKey(
        JobOpeningRequest,
        on_delete=models.CASCADE,
        related_name="rounds",
        help_text="Job opening this interview step belongs to.",
    )
    name = models.CharField(
        max_length=255,
        help_text="Interview step name (e.g. Phone screen, Technical). Not a candidate name.",
    )
    order = models.PositiveIntegerField(
        default=0,
        help_text="Order in the process (0 = first round).",
    )

    class Meta(TimeStampedModel.Meta):
        ordering = ["order", "id"]

    def __str__(self):
        return f"{self.name} (round {self.order})"


class EvaluationDimension(TimeStampedModel):
    """A named, unweighted dimension rated 1–5 in a round (ADR-002/003)."""

    round = models.ForeignKey(
        InterviewRound,
        on_delete=models.CASCADE,
        related_name="dimensions",
        help_text="Interview round this scorecard criterion belongs to.",
    )
    name = models.CharField(
        max_length=255,
        help_text="Rubric label (e.g. Technical skill, Communication), rated 1–5. Not a person name.",
    )
    order = models.PositiveIntegerField(
        default=0,
        help_text="Display order of criteria within the round.",
    )

    class Meta(TimeStampedModel.Meta):
        ordering = ["order", "id"]

    def __str__(self):
        return self.name


class RoundInterviewer(TimeStampedModel):
    """The interviewer assigned to a round. Exactly one active per round.

    Set by the TA Manager at approval, swapped by the Recruiter on reassignment
    (JC-005). Only the active row is schedulable.
    """

    round = models.ForeignKey(
        InterviewRound,
        on_delete=models.CASCADE,
        related_name="interviewers",
        help_text="Interview round this assignment is for.",
    )
    interviewer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="round_assignments",
        help_text="Interviewer user. Only the active assignment can submit a scorecard.",
    )
    is_active = models.BooleanField(
        default=True,
        help_text="Only one active interviewer per round. Inactive rows are historical reassignments.",
    )

    history = HistoricalRecords()

    class Meta(TimeStampedModel.Meta):
        constraints = [
            models.UniqueConstraint(
                fields=["round"],
                condition=models.Q(is_active=True),
                name="uniq_active_interviewer_per_round",
            )
        ]
        indexes = [models.Index(fields=["round", "is_active"])]

    def __str__(self):
        state = "active" if self.is_active else "inactive"
        return f"{self.interviewer} · {self.round} ({state})"


class JobAuditEvent(models.Model):
    """Append-only, immutable audit log for a request's lifecycle.

    Mirrors the immutability of ``ats.core.PermissionAudit``. Supports an
    unbounded number of entries per request (ADR-004/012).
    """

    request = models.ForeignKey(
        JobOpeningRequest,
        on_delete=models.CASCADE,
        related_name="audit_events",
        help_text="Job opening this audit entry belongs to.",
    )
    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="job_audit_events",
        help_text="Null actor = System-actioned.",
    )
    event_type = models.CharField(
        max_length=32,
        choices=AuditEventType.choices,
        help_text="What happened (submit, approve, scorecard, close, etc.).",
    )
    comment = models.TextField(
        blank=True,
        default="",
        help_text="Optional human-readable note.",
    )
    before = models.JSONField(
        null=True,
        blank=True,
        help_text="Field values before the change (audit diff).",
    )
    after = models.JSONField(
        null=True,
        blank=True,
        help_text="Field values after the change (audit diff).",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["request", "created_at"])]

    def __str__(self):
        return f"{self.request_id} · {self.event_type} · {self.created_at:%Y-%m-%d %H:%M}"

    def save(self, *args, **kwargs):
        if self.pk is not None:
            raise ValueError("JobAuditEvent is append-only and cannot be modified.")
        return super().save(*args, **kwargs)


class Scorecard(TimeStampedModel):
    """An interviewer's verdict for one candidate in one round (JC-009).

    The verdict is the decision; the dimension ratings' average is supporting
    detail only and never drives an outcome (ADR-005).
    """

    application = models.ForeignKey(
        "candidates.Application",
        on_delete=models.CASCADE,
        related_name="scorecards",
        help_text="Candidate on this job opening.",
    )
    round = models.ForeignKey(
        InterviewRound,
        on_delete=models.CASCADE,
        related_name="scorecards",
        help_text="Interview round this verdict is for.",
    )
    interviewer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="scorecards",
        help_text="Interviewer who submitted this scorecard.",
    )
    verdict = models.CharField(
        max_length=12,
        choices=Verdict.choices,
        help_text="Rejected, Deferred, or Recommended. Drives pipeline auto-move when not Deferred.",
    )

    history = HistoricalRecords()

    class Meta(TimeStampedModel.Meta):
        constraints = [
            models.UniqueConstraint(
                fields=["application", "round"],
                name="uniq_scorecard_per_application_round",
            )
        ]

    def __str__(self):
        return f"Scorecard {self.application_id}/{self.round_id} · {self.get_verdict_display()}"

    @property
    def round_average(self) -> float | None:
        """Simple mean of dimension ratings — display-only (ADR-005)."""
        ratings = [r.rating for r in self.ratings.all()]
        if not ratings:
            return None
        return round(sum(ratings) / len(ratings), 2)


class DimensionRating(TimeStampedModel):
    """A 1–5 rating for one dimension on a scorecard."""

    scorecard = models.ForeignKey(
        Scorecard,
        on_delete=models.CASCADE,
        related_name="ratings",
        help_text="Scorecard this rating belongs to.",
    )
    dimension = models.ForeignKey(
        EvaluationDimension,
        on_delete=models.PROTECT,
        related_name="ratings",
        help_text="Evaluation dimension being scored.",
    )
    rating = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        help_text="Score from 1 (lowest) to 5 (highest). Supporting detail only; verdict decides outcome.",
    )

    class Meta(TimeStampedModel.Meta):
        constraints = [
            models.UniqueConstraint(
                fields=["scorecard", "dimension"],
                name="uniq_rating_per_scorecard_dimension",
            )
        ]

    def __str__(self):
        return f"{self.dimension} = {self.rating}"


class JobCardSnapshot(models.Model):
    """Immutable point-in-time capture of the request's job content.

    Taken at Approve / Offer / Job Closed (ADR-007). Separate from the live
    display path; snapshots never feed the display.
    """

    request = models.ForeignKey(
        JobOpeningRequest,
        on_delete=models.CASCADE,
        related_name="snapshots",
        help_text="Job opening this snapshot documents.",
    )
    moment = models.CharField(
        max_length=12,
        choices=SnapshotMoment.choices,
        help_text="Decision point when the snapshot was taken (approve, offer, closed).",
    )
    title = models.CharField(
        max_length=255,
        help_text="Job title at capture time (audit only).",
    )
    description = models.TextField(
        blank=True,
        default="",
        help_text="Job description at capture time (audit only).",
    )
    captured_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-captured_at"]
        indexes = [models.Index(fields=["request", "moment"])]

    def __str__(self):
        return f"Snapshot {self.request_id} @ {self.moment}"

    def save(self, *args, **kwargs):
        if self.pk is not None:
            raise ValueError("JobCardSnapshot is immutable and cannot be modified.")
        return super().save(*args, **kwargs)


class JobPosting(TimeStampedModel):
    """Public posting for an approved request (JC-008).

    Confidential CATS fields (budget/salary band) are never exposed here.
    """

    request = models.OneToOneField(
        JobOpeningRequest,
        on_delete=models.CASCADE,
        related_name="posting",
        help_text="Approved job opening shown on the candidate careers site.",
    )
    is_active = models.BooleanField(
        default=True,
        help_text="When checked, listing appears in candidate job browse API.",
    )

    history = HistoricalRecords()

    def __str__(self):
        return f"Posting for request #{self.request_id}"


class ApplicationQuestion(TimeStampedModel):
    """A default application question that pre-fills every new job request.

    Managed only by TA Managers via the Question Bank. ``is_required`` is the
    default Optional/Mandatory setting; a job request may still override it
    per-request when building its Application Question Bank.
    """

    is_required = models.BooleanField(
        default=False,
        help_text="When checked, this question defaults to Mandatory on new job requests.",
    )
    field_type = models.CharField(
        max_length=8,
        choices=ApplicationQuestionType.choices,
        default=ApplicationQuestionType.TEXT,
        help_text="Answer input rendered on the application form.",
    )
    label = models.CharField(
        max_length=255,
        help_text="Question text shown to applicants (e.g. 'Expected Salary').",
    )
    order = models.PositiveIntegerField(
        default=0,
        help_text="Display order in the Question Bank and on job requests.",
    )

    history = HistoricalRecords()

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return self.label


class JobRequestQuestion(TimeStampedModel):
    """An application question attached to a single job request.

    Seeded from the default ``ApplicationQuestion`` bank when a request is built,
    plus any custom questions the author adds. ``requirement`` is the per-request
    Optional/Mandatory choice; ``null`` means the question is included but neither
    marked.
    """

    field_type = models.CharField(
        max_length=8,
        choices=ApplicationQuestionType.choices,
        default=ApplicationQuestionType.TEXT,
        help_text="Answer input rendered on the application form.",
    )
    label = models.CharField(
        max_length=255,
        help_text="Question text shown to applicants.",
    )
    requirement = models.CharField(
        max_length=9,
        choices=QuestionRequirement.choices,
        null=True,
        blank=True,
        help_text="Optional/Mandatory setting for this request; null means unmarked.",
    )
    order = models.PositiveIntegerField(
        default=0,
        help_text="Display order on the application form.",
    )

    request = models.ForeignKey(
        "jobs.JobOpeningRequest",
        related_name="application_questions",
        on_delete=models.CASCADE,
    )

    history = HistoricalRecords()

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return self.label
