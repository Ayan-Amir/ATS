from django.contrib import admin

from ats.jobs.models import (
    ApplicationQuestion,
    DimensionRating,
    EvaluationDimension,
    InterviewRound,
    JobAuditEvent,
    JobCardSnapshot,
    JobOpeningRequest,
    JobPosting,
    JobRequestQuestion,
    RoundInterviewer,
    Scorecard,
)


class ReadOnlyAdmin(admin.ModelAdmin):
    """Admin for append-only / immutable logs — view only."""

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


class AppendOnlyAdmin(ReadOnlyAdmin):
    """Immutable logs that may still be removed when their parent is deleted.

    Deletion is gated on a dedicated permission rather than the model's default
    ``delete_*`` perm, so it can be granted independently of routine admin roles.
    """

    def has_delete_permission(self, request, obj=None):
        return request.user.has_perm("jobs.delete_job_audit_trail")


@admin.register(JobOpeningRequest)
class JobOpeningRequestAdmin(admin.ModelAdmin):
    list_display = ("id", "hiring_manager", "status", "number_of_openings", "openings_filled", "recruiter")
    list_filter = ("status", "urgency")
    search_fields = ("title",)


@admin.register(ApplicationQuestion)
class ApplicationQuestionAdmin(admin.ModelAdmin):
    list_display = ("id", "label", "field_type", "is_required", "order")
    list_filter = ("field_type", "is_required")
    search_fields = ("label",)


@admin.register(JobRequestQuestion)
class JobRequestQuestionAdmin(admin.ModelAdmin):
    list_display = ("id", "request", "label", "field_type", "requirement", "order")
    list_filter = ("field_type", "requirement")
    search_fields = ("label",)


@admin.register(InterviewRound)
class InterviewRoundAdmin(admin.ModelAdmin):
    list_display = ("id", "request", "name", "order")


@admin.register(EvaluationDimension)
class EvaluationDimensionAdmin(admin.ModelAdmin):
    list_display = ("id", "round", "name", "order")


@admin.register(RoundInterviewer)
class RoundInterviewerAdmin(admin.ModelAdmin):
    list_display = ("id", "round", "interviewer", "is_active")
    list_filter = ("is_active",)


@admin.register(Scorecard)
class ScorecardAdmin(admin.ModelAdmin):
    list_display = ("id", "application", "round", "interviewer", "verdict", "created")
    list_filter = ("verdict",)


@admin.register(DimensionRating)
class DimensionRatingAdmin(admin.ModelAdmin):
    list_display = ("id", "scorecard", "dimension", "rating")


@admin.register(JobPosting)
class JobPostingAdmin(admin.ModelAdmin):
    list_display = ("id", "request", "is_active", "created")


@admin.register(JobAuditEvent)
class JobAuditEventAdmin(AppendOnlyAdmin):
    list_display = ("id", "request", "event_type", "actor", "created_at")
    list_filter = ("event_type",)


@admin.register(JobCardSnapshot)
class JobCardSnapshotAdmin(AppendOnlyAdmin):
    list_display = ("id", "request", "moment", "title", "captured_at")
    list_filter = ("moment",)
