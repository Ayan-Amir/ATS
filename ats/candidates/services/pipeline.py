from django.db import transaction

from ats.candidates.choices import StageKind, TransitionTrigger
from ats.candidates.models import Application, Stage, StageTransition
from ats.jobs.constants import AuditEventType, Verdict


def build_pipeline(request) -> list[Stage]:
    """Create the ordered stage set for a request from its HM-defined rounds.

    Idempotent — does nothing if stages already exist. Interview stages link to
    their round; terminal Offer and Cancellation stages are appended.
    """
    if request.stages.exists():
        return list(request.stages.all())

    stages: list[Stage] = []
    order = 0
    for round_obj in request.rounds.all().order_by("order", "id"):
        stages.append(
            Stage(request=request, name=round_obj.name, order=order, kind=StageKind.INTERVIEW, round=round_obj)
        )
        order += 1
    stages.append(Stage(request=request, name="Offer", order=order, kind=StageKind.OFFER))
    order += 1
    stages.append(Stage(request=request, name="Cancellation", order=order, kind=StageKind.CANCELLATION))
    Stage.objects.bulk_create(stages)
    return list(request.stages.all())


def _record_transition(application, from_stage, to_stage, *, actor, trigger, reason):
    # Imported lazily to avoid a jobs <-> candidates import cycle at module load.
    from ats.jobs.services.audit import AuditService

    StageTransition.objects.create(
        application=application,
        from_stage=from_stage,
        to_stage=to_stage,
        actor=actor,
        trigger=trigger,
        reason=reason,
    )
    AuditService(application.request).record_event(
        event_type=AuditEventType.STAGE_TRANSITION,
        actor=actor,
        comment=reason,
        before={"application_id": application.pk, "stage_id": getattr(from_stage, "pk", None)},
        after={"application_id": application.pk, "stage_id": getattr(to_stage, "pk", None)},
    )


@transaction.atomic
def move_application(
    application: Application,
    to_stage: Stage,
    *,
    actor=None,
    trigger: str = TransitionTrigger.MANUAL,
    reason: str = "",
) -> Application:
    """Move an application to a stage, logging a StageTransition + audit event.

    ``actor=None`` records a System-actioned transition.
    """
    from_stage = application.current_stage
    _record_transition(application, from_stage, to_stage, actor=actor, trigger=trigger, reason=reason)
    application.current_stage = to_stage
    application.is_active = to_stage.kind != StageKind.CANCELLATION
    application.save(update_fields=["current_stage", "is_active", "modified"])
    return application


def auto_move_on_verdict(scorecard, *, actor=None) -> Application | None:
    """Verdict-driven auto-move (JC-010). System-actioned (actor=None).

    Rejected → Cancellation. Recommended → next interview round, or Offer if the
    verdict was on the last round. Deferred → no move.
    """
    application = scorecard.application
    request = application.request
    verdict = scorecard.verdict

    if verdict == Verdict.DEFERRED:
        return None

    stages = list(request.stages.order_by("order", "id"))
    by_kind = {StageKind.OFFER: None, StageKind.CANCELLATION: None}
    for stage in stages:
        if stage.kind in by_kind and by_kind[stage.kind] is None:
            by_kind[stage.kind] = stage

    if verdict == Verdict.REJECTED:
        target = by_kind[StageKind.CANCELLATION]
        return move_application(
            application, target, actor=actor, trigger=TransitionTrigger.VERDICT_REJECTED,
            reason="Auto-move: interviewer rejected.",
        )

    # RECOMMENDED — advance to the next interview stage, else Offer.
    interview_stages = [s for s in stages if s.kind == StageKind.INTERVIEW]
    current_round_stage = next((s for s in interview_stages if s.round_id == scorecard.round_id), None)
    target = by_kind[StageKind.OFFER]
    if current_round_stage is not None:
        later = [s for s in interview_stages if s.order > current_round_stage.order]
        if later:
            target = later[0]
    return move_application(
        application, target, actor=actor, trigger=TransitionTrigger.VERDICT_RECOMMENDED,
        reason="Auto-move: interviewer recommended.",
    )
