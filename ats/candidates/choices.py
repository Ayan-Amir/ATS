from django.db import models


class StageKind(models.TextChoices):
    SCREENING = "screening", "Screening"
    INTERVIEW = "interview", "Interview Round"
    OFFER = "offer", "Offer"
    CANCELLATION = "cancellation", "Cancellation"


class TransitionTrigger(models.TextChoices):
    MANUAL = "manual", "Manual"
    VERDICT_REJECTED = "verdict_rejected", "Verdict: Rejected"
    VERDICT_RECOMMENDED = "verdict_recommended", "Verdict: Recommended"
    JOB_CLOSED = "job_closed", "Job Closed"
