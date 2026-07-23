from django.db import transaction
from django.db.models import F
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from ats.candidates.choices import StageKind, TransitionTrigger
from ats.candidates.services.pipeline import move_application
from ats.jobs.constants import AuditEventType, ClosureReason, RequestStatus, SnapshotMoment
from ats.jobs.models import JobOpeningRequest, JobPosting
from ats.jobs.services.audit import AuditService
from ats.jobs.services.snapshots import SnapshotService


class ClosureService:
    """Hiring and closure workflow for a job opening request (JC-011)."""

    def __init__(self, request: JobOpeningRequest, actor=None):
        self.request = request
        self.actor = actor
        self.audit = AuditService(request)

    @classmethod
    def for_application(cls, application, actor=None) -> "ClosureService":
        """Build a service for the request that owns ``application``."""
        return cls(application.request, actor=actor)

    @transaction.atomic
    def close(self, reason: str) -> JobOpeningRequest:
        """Close a job. Any reason moves remaining active candidates to
        Cancellation and snapshots the job card at closure.
        """
        if reason not in ClosureReason.values:
            raise ValidationError("A valid closure reason is required.")
        if self.request.status == RequestStatus.CLOSED:
            raise ValidationError("Request is already closed.")

        cancellation_stage = self.request.stages.filter(kind=StageKind.CANCELLATION).first()
        if cancellation_stage is not None:
            for application in self.request.applications.filter(is_active=True):
                move_application(
                    application,
                    cancellation_stage,
                    actor=self.actor,
                    trigger=TransitionTrigger.JOB_CLOSED,
                    reason=f"Job closed ({reason}).",
                )

        self.request.status = RequestStatus.CLOSED
        self.request.closure_reason = reason
        self.request.closed_at = timezone.now()
        self.request.save(update_fields=["status", "closure_reason", "closed_at", "modified"])

        # Take the posting off the candidate careers site.
        JobPosting.objects.filter(request=self.request).update(is_active=False)

        SnapshotService(self.request, actor=self.actor).capture(SnapshotMoment.CLOSED)
        self.audit.record_event(
            event_type=AuditEventType.CLOSED, actor=self.actor, comment=f"Closed: {reason}"
        )
        return self.request

    @transaction.atomic
    def mark_hired(self, application) -> JobOpeningRequest:
        """Record a hire for an application, incrementing the fill counter.

        The job stays Active until all openings are filled, then auto-closes as
        Hired. Multi-opening jobs do not close on the first hire.
        """
        if not application.is_hired:
            application.is_hired = True
            application.save(update_fields=["is_hired", "modified"])
            self.request.openings_filled = F("openings_filled") + 1
            self.request.save(update_fields=["openings_filled", "modified"])
            self.request.refresh_from_db(fields=["openings_filled"])

        if self.request.is_fully_filled and self.request.status != RequestStatus.CLOSED:
            self.close(ClosureReason.HIRED)
        return self.request
