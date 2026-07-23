from ats.jobs.constants import AuditEventType
from ats.jobs.models import JobCardSnapshot, JobOpeningRequest
from ats.jobs.services.audit import AuditService


class SnapshotService:
    """Immutable job content snapshots for a request (ADR-007)."""

    def __init__(self, request: JobOpeningRequest, actor=None):
        self.request = request
        self.actor = actor

    def capture(self, moment: str) -> JobCardSnapshot:
        """Capture the request's job content at a decision point."""
        snapshot = JobCardSnapshot.objects.create(
            request=self.request,
            moment=moment,
            title=self.request.title,
            description=self.request.description,
        )
        AuditService(self.request).record_event(
            event_type=AuditEventType.SNAPSHOT_TAKEN,
            actor=self.actor,
            comment=f"Snapshot captured at {moment}.",
            after={"snapshot_id": snapshot.pk, "moment": moment},
        )
        return snapshot
