from django.db import transaction
from rest_framework.exceptions import ValidationError

from ats.candidates.services.pipeline import auto_move_on_verdict
from ats.jobs.constants import AuditEventType, Verdict
from ats.jobs.models import DimensionRating, InterviewRound, RoundInterviewer, Scorecard
from ats.jobs.services.audit import AuditService


class ScorecardService:
    """Interviewer scorecard submission for one interview round (JC-009).

    Scoped to a round rather than a request: every rule here is round-local, and
    the round's request is reachable via ``self.request`` for auditing.
    """

    def __init__(self, round_obj: InterviewRound, interviewer):
        self.round = round_obj
        self.interviewer = interviewer
        self.request = round_obj.request
        self.audit = AuditService(self.request)

    @transaction.atomic
    def submit(self, *, application, verdict: str, ratings: list) -> Scorecard:
        """Submit the interviewer's verdict + dimension ratings for the round.

        Verdict is required and is the decision; ratings are supporting detail
        only. Triggers the verdict-driven auto-move (JC-010).
        """
        if verdict not in Verdict.values:
            raise ValidationError("A valid verdict is required to submit a scorecard.")

        active = RoundInterviewer.objects.filter(round=self.round, is_active=True).first()
        if active is None or active.interviewer_id != self.interviewer.id:
            raise ValidationError("Only the round's assigned interviewer can submit this scorecard.")

        if application.request_id != self.round.request_id:
            raise ValidationError("Application and round belong to different requests.")

        if application.current_stage is None or application.current_stage.round_id != self.round.id:
            raise ValidationError("Candidate must be at this round to submit a scorecard.")

        if Scorecard.objects.filter(application=application, round=self.round).exists():
            raise ValidationError("A scorecard already exists for this candidate and round.")

        scorecard = Scorecard.objects.create(
            application=application,
            round=self.round,
            interviewer=self.interviewer,
            verdict=verdict,
        )

        valid_dimension_ids = set(self.round.dimensions.values_list("id", flat=True))
        seen_dimension_ids: set = set()
        for row in ratings or []:
            dimension_id = row.get("dimension")
            if dimension_id in seen_dimension_ids:
                continue
            seen_dimension_ids.add(dimension_id)
            if dimension_id not in valid_dimension_ids:
                raise ValidationError(f"Dimension {dimension_id} does not belong to this round.")
            DimensionRating.objects.create(
                scorecard=scorecard,
                dimension_id=dimension_id,
                rating=row.get("rating"),
            )

        self.audit.record_event(
            event_type=AuditEventType.SCORECARD_SUBMITTED,
            actor=self.interviewer,
            comment=f"Verdict: {verdict}",
            after={"scorecard_id": scorecard.pk, "verdict": verdict, "round_average": scorecard.round_average},
        )

        auto_move_on_verdict(scorecard)
        return scorecard
