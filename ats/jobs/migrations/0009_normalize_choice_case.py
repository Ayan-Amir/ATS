from django.db import migrations

# Choice values for JobOpeningRequest.status/urgency/closure_reason, JobAuditEvent.event_type,
# Scorecard.verdict, and JobCardSnapshot.moment were changed from lowercase to UPPERCASE in the
# "Rework job request flow for HM/TA Manager review cycle" change. Rows written before that change
# still hold the old lowercase codes, which no longer match any choice - this backfills them.
# Each field only gets its own mapping: blindly applying the full mapping to a narrower column
# (e.g. status is varchar(20)) errors on values that belong to a different field.
STATUS_MAP = {
    "draft": "DRAFT",
    "pending_approval": "PENDING_APPROVAL",
    "revision_requested": "REVISION_REQUESTED",
    "approved": "APPROVED",
    "posted": "POSTED",
    "closed": "CLOSED",
}
URGENCY_MAP = {"low": "LOW", "medium": "MEDIUM", "high": "HIGH"}
CLOSURE_REASON_MAP = {
    "hired": "HIRED",
    "no_need": "NO_NEED",
    "budget_constraint": "BUDGET_CONSTRAINT",
    "partially_filled_closing_early": "PARTIALLY_FILLED_CLOSING_EARLY",
}
AUDIT_EVENT_TYPE_MAP = {
    "created": "CREATED",
    "submitted": "SUBMITTED",
    "approved": "APPROVED",
    "revision_requested": "REVISION_REQUESTED",
    "resubmitted": "RESUBMITTED",
    "interviewer_reassigned": "INTERVIEWER_REASSIGNED",
    "stage_transition": "STAGE_TRANSITION",
    "scorecard_submitted": "SCORECARD_SUBMITTED",
    "closed": "CLOSED",
    "snapshot_taken": "SNAPSHOT_TAKEN",
}
VERDICT_MAP = {"rejected": "REJECTED", "deferred": "DEFERRED", "recommended": "RECOMMENDED"}
SNAPSHOT_MOMENT_MAP = {"approve": "APPROVE", "offer": "OFFER", "closed": "CLOSED"}


def _normalize(model, field, mapping):
    for old, new in mapping.items():
        model.objects.filter(**{field: old}).update(**{field: new})


def normalize_forward(apps, schema_editor):
    JobOpeningRequest = apps.get_model("jobs", "JobOpeningRequest")
    HistoricalJobOpeningRequest = apps.get_model("jobs", "HistoricalJobOpeningRequest")
    JobAuditEvent = apps.get_model("jobs", "JobAuditEvent")
    Scorecard = apps.get_model("jobs", "Scorecard")
    HistoricalScorecard = apps.get_model("jobs", "HistoricalScorecard")
    JobCardSnapshot = apps.get_model("jobs", "JobCardSnapshot")

    for model in (JobOpeningRequest, HistoricalJobOpeningRequest):
        _normalize(model, "status", STATUS_MAP)
        _normalize(model, "urgency", URGENCY_MAP)
        _normalize(model, "closure_reason", CLOSURE_REASON_MAP)

    _normalize(JobAuditEvent, "event_type", AUDIT_EVENT_TYPE_MAP)
    _normalize(Scorecard, "verdict", VERDICT_MAP)
    _normalize(HistoricalScorecard, "verdict", VERDICT_MAP)
    _normalize(JobCardSnapshot, "moment", SNAPSHOT_MOMENT_MAP)


class Migration(migrations.Migration):
    dependencies = [
        ("jobs", "0008_historicaljobopeningrequest_budget_max_and_more"),
    ]

    operations = [
        migrations.RunPython(normalize_forward, migrations.RunPython.noop),
    ]
