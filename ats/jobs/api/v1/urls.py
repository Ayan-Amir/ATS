from django.urls import path

from ats.jobs.api.v1.views import (
    ApplicationQuestionDetailView,
    ApplicationQuestionListCreateView,
    JobOpeningRequestApproveView,
    JobOpeningRequestAuditEventsView,
    JobOpeningRequestCloseView,
    JobOpeningRequestDetailView,
    JobOpeningRequestListCreateView,
    JobOpeningRequestPipelineView,
    JobOpeningRequestReassignInterviewerView,
    JobOpeningRequestRequestRevisionView,
    JobOpeningRequestStatsView,
    JobOpeningRequestSubmitView,
    JobPostingDetailView,
    JobPostingListView,
    RecruiterPerformanceView,
)

urlpatterns = [
    path("requests/", JobOpeningRequestListCreateView.as_view(), name="job-request-list"),
    path("requests/stats/", JobOpeningRequestStatsView.as_view(), name="job-request-stats"),
    path(
        "requests/recruiter-performance/",
        RecruiterPerformanceView.as_view(),
        name="job-request-recruiter-performance",
    ),
    path("requests/<int:pk>/", JobOpeningRequestDetailView.as_view(), name="job-request-detail"),
    path("requests/<int:pk>/submit/", JobOpeningRequestSubmitView.as_view(), name="job-request-submit"),
    path("requests/<int:pk>/approve/", JobOpeningRequestApproveView.as_view(), name="job-request-approve"),
    path(
        "requests/<int:pk>/request_revision/",
        JobOpeningRequestRequestRevisionView.as_view(),
        name="job-request-request-revision",
    ),
    path(
        "requests/<int:pk>/reassign_interviewer/",
        JobOpeningRequestReassignInterviewerView.as_view(),
        name="job-request-reassign-interviewer",
    ),
    path("requests/<int:pk>/close/", JobOpeningRequestCloseView.as_view(), name="job-request-close"),
    path(
        "requests/<int:pk>/audit_events/",
        JobOpeningRequestAuditEventsView.as_view(),
        name="job-request-audit-events",
    ),
    path("requests/<int:pk>/pipeline/", JobOpeningRequestPipelineView.as_view(), name="job-request-pipeline"),
    path(
        "question-bank/",
        ApplicationQuestionListCreateView.as_view(),
        name="application-question-list",
    ),
    path(
        "question-bank/<int:pk>/",
        ApplicationQuestionDetailView.as_view(),
        name="application-question-detail",
    ),
    path("postings/", JobPostingListView.as_view(), name="job-posting-list"),
    path("postings/<int:pk>/", JobPostingDetailView.as_view(), name="job-posting-detail"),
]
