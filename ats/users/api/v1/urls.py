from django.urls import path

from .views import (
    CandidateGoogleSocialLoginView,
    DeleteAccountAPIView,
    LogoutView,
    MeView,
    RefreshView,
    StaffGoogleSocialLoginView,
    StaffInvitationAcceptView,
    StaffUsersView,
)


urlpatterns = [
    path(
        "auth/google/staff/",
        StaffGoogleSocialLoginView.as_view(),
        name="google_callback_staff",
    ),
    path(
        "auth/google/candidate/",
        CandidateGoogleSocialLoginView.as_view(),
        name="google_callback_candidate",
    ),
    path(
        "auth/staff/accept-invitation/",
        StaffInvitationAcceptView.as_view(),
        name="staff_accept_invitation",
    ),
    path("auth/refresh/", RefreshView.as_view(), name="auth_refresh"),
    path("auth/logout/", LogoutView.as_view(), name="auth_logout"),
    path("auth/me/", MeView.as_view(), name="auth_me"),
    path("staff/", StaffUsersView.as_view(), name="staff_users"),
    path("delete-account/", DeleteAccountAPIView.as_view(), name="delete_account"),
]
