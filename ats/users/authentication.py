from dj_rest_auth.jwt_auth import JWTCookieAuthentication

from ats.users.services.active_jti import assert_access_jti_matches_user_session


class ActiveJtiJWTCookieAuthentication(JWTCookieAuthentication):
    """JWT in httpOnly cookie; access jti must match user.active_jti when set (last login wins)."""

    def authenticate(self, request):
        result = super().authenticate(request)
        if result is None:
            return None
        user, validated_token = result
        assert_access_jti_matches_user_session(user, validated_token)
        return user, validated_token
