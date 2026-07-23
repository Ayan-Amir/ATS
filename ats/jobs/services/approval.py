from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from ats.candidates.services.pipeline import build_pipeline
from ats.jobs.constants import AuditEventType, RequestStatus, SnapshotMoment
from ats.jobs.models import InterviewRound, JobOpeningRequest, JobPosting, RoundInterviewer
from ats.jobs.services.audit import AuditService
from ats.jobs.services.snapshots import SnapshotService


class ApprovalService:
    """The approval workflow for a job opening request (JC-004 — JC-006)."""

    def __init__(self, request: JobOpeningRequest, actor=None):
        self.request = request
        self.actor = actor
        self.audit = AuditService(request)

    @staticmethod
    def assign_active_interviewer(round_obj: InterviewRound, interviewer) -> RoundInterviewer:
        """Make ``interviewer`` the single active interviewer on the round.

        Deactivates any other active assignment first so the partial-unique
        constraint (one active per round) always holds.
        """
        RoundInterviewer.objects.filter(round=round_obj, is_active=True).exclude(
            interviewer=interviewer
        ).update(is_active=False)
        existing = (
            RoundInterviewer.objects.filter(round=round_obj, interviewer=interviewer).order_by("-id").first()
        )
        if existing is not None:
            if not existing.is_active:
                existing.is_active = True
                existing.save(update_fields=["is_active", "modified"])
            return existing
        return RoundInterviewer.objects.create(round=round_obj, interviewer=interviewer, is_active=True)

    @transaction.atomic
    def submit_for_approval(self) -> JobOpeningRequest:
        # A submitter who can approve requests (a TA Manager) doesn't need a
        # second TA to sign off — their submission lands APPROVED directly. A
        # Hiring Manager lacks the approve permission (even if granted
        # manage_all), so their request always goes to PENDING_APPROVAL.
        auto_approve = self.actor is not None and self.actor.has_perm("core.ats_job_approve")
        submittable_statuses = (
            (RequestStatus.DRAFT, RequestStatus.REVISION_REQUESTED, RequestStatus.PENDING_APPROVAL)
            if auto_approve
            else (RequestStatus.DRAFT, RequestStatus.REVISION_REQUESTED)
        )
        if self.request.status not in submittable_statuses:
            raise ValidationError("Only a draft or revision-requested request can be submitted.")
        resubmitting = self.request.status == RequestStatus.REVISION_REQUESTED
        if auto_approve:
            # A TA Manager's own request needs no second sign-off — run the full
            # approval (pipeline, posting, snapshot) using the recruiter/budget/
            # strategy they filled in on the create/edit form, so it lands live
            # rather than a dangling "approved" request with no posting.
            self.request.status = RequestStatus.PENDING_APPROVAL
            return self.approve(
                recruiter=self.request.recruiter,
                budget_salary_band=self.request.budget_salary_band or "",
                recruitment_strategy=self.request.recruitment_strategy or "",
            )
        self.request.status = RequestStatus.PENDING_APPROVAL
        self.request.save(update_fields=["status", "modified"])
        self.audit.record_event(
            event_type=AuditEventType.RESUBMITTED if resubmitting else AuditEventType.SUBMITTED,
            actor=self.actor,
        )
        return self.request

    @transaction.atomic
    def approve(
        self,
        *,
        recruiter,
        budget_salary_band: str,
        recruitment_strategy: str,
    ) -> JobOpeningRequest:
        """Approve a pending request (JC-004).

        ``self.actor`` is the approving TA manager. Requires a recruiter.
        Interviewers are staffed per round by the recruiter after approval via
        ``reassign_interviewer`` (JC-005).

        Also accepts a request that's already ``APPROVED`` (auto-approved on
        submission by its TA Manager author) so recruiter/budget can be
        attached afterwards without a second approval cycle.
        """
        if self.request.status not in (RequestStatus.PENDING_APPROVAL, RequestStatus.APPROVED):
            raise ValidationError("Only a pending-approval or approved request can be approved.")
        if recruiter is None:
            raise ValidationError("A recruiter must be assigned before approval.")

        before = self.audit.approval_fields_snapshot()

        self.request.recruiter = recruiter
        self.request.budget_salary_band = budget_salary_band
        self.request.recruitment_strategy = recruitment_strategy
        self.request.approved_by = self.actor
        self.request.approved_at = timezone.now()
        self.request.status = RequestStatus.APPROVED
        self.request.save()

        # Build the candidate pipeline now so downstream verdict auto-moves work.
        build_pipeline(self.request)
        # Auto-publish to the candidate careers site (FR-POST-01).
        JobPosting.objects.update_or_create(request=self.request, defaults={"is_active": True})
        SnapshotService(self.request, actor=self.actor).capture(SnapshotMoment.APPROVE)
        self.audit.record_event(
            event_type=AuditEventType.APPROVED,
            actor=self.actor,
            before=before,
            after=self.audit.approval_fields_snapshot(),
        )
        return self.request

    @transaction.atomic
    def request_revision(self, comment: str) -> JobOpeningRequest:
        """Send a request back to the HM (JC-006). Approval fields are NOT cleared."""
        if not (comment or "").strip():
            raise ValidationError("A comment is required when requesting a revision.")
        if self.request.status != RequestStatus.PENDING_APPROVAL:
            raise ValidationError("Only a pending-approval request can be sent for revision.")
        self.request.status = RequestStatus.REVISION_REQUESTED
        self.request.save(update_fields=["status", "modified"])
        self.audit.record_event(
            event_type=AuditEventType.REVISION_REQUESTED,
            actor=self.actor,
            comment=comment,
            after=self.audit.approval_fields_snapshot(),
        )
        return self.request

    @transaction.atomic
    def reassign_interviewer(self, round_obj: InterviewRound, new_interviewer) -> RoundInterviewer:
        """Recruiter swaps a round's interviewer post-approval (JC-005)."""
        previous = RoundInterviewer.objects.filter(round=round_obj, is_active=True).first()
        previous_id = previous.interviewer_id if previous else None
        assignment = self.assign_active_interviewer(round_obj, new_interviewer)
        self.audit.record_event(
            event_type=AuditEventType.INTERVIEWER_REASSIGNED,
            actor=self.actor,
            comment=f"Round '{round_obj.name}' interviewer reassigned.",
            before={"round_id": round_obj.pk, "interviewer_id": previous_id},
            after={"round_id": round_obj.pk, "interviewer_id": new_interviewer.pk},
        )
        return assignment
