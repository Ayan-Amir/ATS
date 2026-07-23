from ats.jobs.models import JobAuditEvent, JobOpeningRequest


class AuditService:
    """Audit trail for a single job opening request."""

    def __init__(self, request: JobOpeningRequest):
        self.request = request

    def record_event(
        self,
        *,
        event_type: str,
        actor=None,
        comment: str = "",
        before: dict | None = None,
        after: dict | None = None,
    ) -> JobAuditEvent:
        """Append an immutable audit entry for a request. ``actor=None`` = System."""
        return JobAuditEvent.objects.create(
            request=self.request,
            actor=actor,
            event_type=event_type,
            comment=comment,
            before=before,
            after=after,
        )

    def approval_fields_snapshot(self) -> dict:
        """The approval-stage field values, for before/after audit diffs."""
        return {
            "budget_salary_band": self.request.budget_salary_band,
            "recruitment_strategy": self.request.recruitment_strategy,
            "recruiter_id": self.request.recruiter_id,
            "number_of_openings": self.request.number_of_openings,
            "status": self.request.status,
        }
