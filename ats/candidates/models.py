from django.conf import settings
from django.db import models
from django_extensions.db.models import TimeStampedModel
from simple_history.models import HistoricalRecords

from ats.candidates.choices import StageKind, TransitionTrigger


class Stage(TimeStampedModel):
    """An ordered pipeline stage for a request. Interview stages link to the
    HM-defined round they represent; terminal stages are Offer and Cancellation.
    """

    request = models.ForeignKey(
        "jobs.JobOpeningRequest",
        on_delete=models.CASCADE,
        related_name="stages",
        help_text="Job opening this Kanban column belongs to. Stages are usually created when TA approves the request.",
    )
    name = models.CharField(
        max_length=255,
        help_text="Column label: interview step name (e.g. Phone screen) or Offer / Cancellation. Not a candidate name.",
    )
    order = models.PositiveIntegerField(
        default=0,
        help_text="Left-to-right position on the board (0 = first). Interview rounds, then Offer, then Cancellation.",
    )
    kind = models.CharField(
        max_length=16,
        choices=StageKind.choices,
        default=StageKind.INTERVIEW,
        help_text="Interview round column, or terminal Offer / Cancellation.",
    )
    round = models.ForeignKey(
        "jobs.InterviewRound",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="stages",
        help_text="Required for interview columns: the HM-defined round. Leave blank for Offer and Cancellation.",
    )

    class Meta(TimeStampedModel.Meta):
        ordering = ["order", "id"]
        indexes = [models.Index(fields=["request", "order"])]

    def __str__(self):
        return f"{self.name} ({self.get_kind_display()})"


class Application(TimeStampedModel):
    """A candidate progressing through a request's pipeline."""

    request = models.ForeignKey(
        "jobs.JobOpeningRequest",
        on_delete=models.CASCADE,
        related_name="applications",
        help_text="Job opening this person is in the pipeline for.",
    )
    candidate = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="applications",
        help_text="Candidate user. One application per candidate per job opening.",
    )
    current_stage = models.ForeignKey(
        Stage,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="applications",
        help_text="Current Kanban column. Set by recruiter move, verdict auto-move, or job close.",
    )
    is_active = models.BooleanField(
        default=True,
        help_text="False when the candidate is in Cancellation or otherwise off the active pipeline.",
    )
    is_hired = models.BooleanField(
        default=False,
        help_text="Set when recruiter marks hired; counts toward openings filled on the job.",
    )

    history = HistoricalRecords()

    class Meta(TimeStampedModel.Meta):
        constraints = [
            models.UniqueConstraint(
                fields=["request", "candidate"],
                name="uniq_application_per_request_candidate",
            )
        ]
        indexes = [models.Index(fields=["request", "is_active"])]

    def __str__(self):
        req = self.request
        return f"{self.candidate} · {req.title} ({req.get_status_display()})"


class StageTransition(models.Model):
    """Append-only record of every pipeline move (PRD §4.7).

    A null ``actor`` marks a System-actioned transition (e.g. verdict-driven
    auto-move).
    """

    application = models.ForeignKey(
        Application,
        on_delete=models.CASCADE,
        related_name="transitions",
        help_text="Application that moved.",
    )
    from_stage = models.ForeignKey(
        Stage,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="transitions_from",
        help_text="Previous column (empty on first move onto the board).",
    )
    to_stage = models.ForeignKey(
        Stage,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="transitions_to",
        help_text="New column after the move.",
    )
    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="stage_transitions",
        help_text="Null actor = System-actioned.",
    )
    trigger = models.CharField(
        max_length=24,
        choices=TransitionTrigger.choices,
        default=TransitionTrigger.MANUAL,
        help_text="Manual recruiter move, verdict auto-move, or job closed.",
    )
    reason = models.TextField(
        blank=True,
        default="",
        help_text="Optional note (recruiter comment or system message).",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["application", "created_at"])]

    def __str__(self):
        return f"{self.application_id}: {self.from_stage_id} → {self.to_stage_id}"

    def save(self, *args, **kwargs):
        if self.pk is not None:
            raise ValueError("StageTransition is append-only and cannot be modified.")
        return super().save(*args, **kwargs)
