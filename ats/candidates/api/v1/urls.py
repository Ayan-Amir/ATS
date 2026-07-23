from django.urls import path

from ats.candidates.api.v1.views import (
    ApplicationDetailView,
    ApplicationListCreateView,
    ApplicationMarkHiredView,
    ApplicationMoveView,
    ApplicationSubmitScorecardView,
    ApplicationTransitionsView,
)

urlpatterns = [
    path("applications/", ApplicationListCreateView.as_view(), name="application-list"),
    path("applications/<int:pk>/", ApplicationDetailView.as_view(), name="application-detail"),
    path("applications/<int:pk>/move/", ApplicationMoveView.as_view(), name="application-move"),
    path(
        "applications/<int:pk>/mark_hired/",
        ApplicationMarkHiredView.as_view(),
        name="application-mark-hired",
    ),
    path(
        "applications/<int:pk>/submit_scorecard/",
        ApplicationSubmitScorecardView.as_view(),
        name="application-submit-scorecard",
    ),
    path(
        "applications/<int:pk>/transitions/",
        ApplicationTransitionsView.as_view(),
        name="application-transitions",
    ),
]
