from django.conf import settings
from django.contrib.auth import get_user_model
from dj_rest_auth.jwt_auth import get_refresh_view, set_jwt_cookies, unset_jwt_cookies
from dj_rest_auth.registration.views import SocialLoginView
from dj_rest_auth.utils import jwt_encode
from dj_rest_auth.views import LogoutView as DJRestAuthLogoutView
from dj_rest_auth.views import UserDetailsView
from rest_framework import status
from rest_framework.exceptions import ValidationError
from rest_framework.generics import ListAPIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import AccessToken, RefreshToken

from ats.users.api.v1.serializers import (
    CandidateGoogleLoginSerializer,
    StaffGoogleLoginSerializer,
    StaffInvitationAcceptSerializer,
    StaffUserSerializer,
    UserDetailsSerializer,
)
from ats.users.authentication import ActiveJtiJWTCookieAuthentication
from ats.users.constants import ROLE_KEYS, SOCIAL_GOOGLE_PORTAL_CANDIDATE, STAFF_PORTAL_GROUPS
from ats.users.google_adapters import GoogleAccessTokenOAuth2Adapter
from ats.users.services.active_jti import clear_active_jti, set_active_jti_from_access_token
from ats.users.services.candidate_auth import ensure_candidate_user
from ats.users.services.staff_invitation import accept_staff_invitation

User = get_user_model()


class StaffGoogleSocialLoginView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = StaffGoogleLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data["user"]
        response = Response(
            UserDetailsSerializer(user, context={"request": request}).data,
            status=status.HTTP_200_OK,
        )
        access, refresh = jwt_encode(user)
        set_active_jti_from_access_token(user, access)
        set_jwt_cookies(response, access, refresh)
        return response


class StaffInvitationAcceptView(APIView):
    """Public endpoint the staff activation link hits to accept an invitation.

    Once accepted, the invitee can sign in via ``auth/google/staff/``.
    """

    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = StaffInvitationAcceptSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        accept_staff_invitation(
            token=serializer.validated_data["token"],
            email=serializer.validated_data["email"],
        )
        return Response({"detail": "Invitation accepted."}, status=status.HTTP_200_OK)


class CandidateGoogleSocialLoginView(SocialLoginView):
    adapter_class = GoogleAccessTokenOAuth2Adapter
    serializer_class = CandidateGoogleLoginSerializer
    authentication_classes = []
    permission_classes = [AllowAny]

    def dispatch(self, request, *args, **kwargs):
        request.cogent_google_portal = SOCIAL_GOOGLE_PORTAL_CANDIDATE
        return super().dispatch(request, *args, **kwargs)

    def login(self):
        super().login()
        ensure_candidate_user(
            self.user.email,
            first_name=self.user.first_name or "",
            last_name=self.user.last_name or "",
        )

    def get_response(self):
        response = super().get_response()
        if response.status_code == status.HTTP_200_OK and self.user.is_authenticated:
            cookie = response.cookies.get(settings.JWT_AUTH_COOKIE)
            if cookie and cookie.value:
                set_active_jti_from_access_token(self.user, cookie.value)
        return response


_BaseRefreshView = get_refresh_view()


class RefreshView(_BaseRefreshView):
    permission_classes = [AllowAny]

    def finalize_response(self, request, response, *args, **kwargs):
        response = super().finalize_response(request, response, *args, **kwargs)
        if response.status_code != status.HTTP_200_OK:
            return response
        access = response.data.get("access")
        if not access:
            return response
        token = AccessToken(access)
        user = User.objects.filter(pk=token["user_id"]).first()
        if user and user.is_active:
            set_active_jti_from_access_token(user, access)
        return response


class LogoutView(DJRestAuthLogoutView):
    authentication_classes = [ActiveJtiJWTCookieAuthentication]
    permission_classes = [IsAuthenticated]

    def logout(self, request):
        # dj-rest-auth's logout blacklists request.data["refresh"], but our refresh
        # token lives in an httpOnly cookie the frontend can't send in the body —
        # so blacklist from the cookie ourselves instead of calling super().
        if request.user.is_authenticated:
            clear_active_jti(request.user)
        refresh = request.COOKIES.get(settings.JWT_AUTH_REFRESH_COOKIE)
        if refresh:
            try:
                RefreshToken(refresh).blacklist()
            except TokenError:
                pass
        response = Response({"detail": "Successfully logged out."}, status=status.HTTP_200_OK)
        unset_jwt_cookies(response)
        return response


class MeView(UserDetailsView):
    serializer_class = UserDetailsSerializer
    authentication_classes = [ActiveJtiJWTCookieAuthentication]
    permission_classes = [IsAuthenticated]


class StaffUsersView(ListAPIView):
    """Staff directory for assignment pickers (TA approval: recruiter + interviewers).

    ``?role=RECRUITER`` filters to one role group (keys from ``ROLE_KEYS``);
    omitting it returns all staff-portal users. Unpaginated — the staff
    directory is picker-sized.
    """

    serializer_class = StaffUserSerializer
    pagination_class = None
    permission_map = {"get": "ats_job_assign_recruiter"}

    def get_queryset(self):
        role = self.request.query_params.get("role")
        group_names = STAFF_PORTAL_GROUPS
        if role:
            group_name = next((name for name, key in ROLE_KEYS.items() if key == role), None)
            if group_name is None or group_name not in STAFF_PORTAL_GROUPS:
                raise ValidationError({"role": ["Unknown staff role."]})
            group_names = (group_name,)
        return (
            User.objects.filter(is_active=True, groups__name__in=group_names)
            .distinct()
            .order_by("first_name", "last_name", "id")
        )


class DeleteAccountAPIView(APIView):
    authentication_classes = [ActiveJtiJWTCookieAuthentication]
    permission_classes = [IsAuthenticated]

    def delete(self, request):
        user = request.user
        response = Response(status=status.HTTP_204_NO_CONTENT)
        unset_jwt_cookies(response)
        user.delete()
        return response
