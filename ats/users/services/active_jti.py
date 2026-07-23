from rest_framework.exceptions import PermissionDenied
from rest_framework_simplejwt.tokens import AccessToken


from rest_framework.exceptions import PermissionDenied
from rest_framework_simplejwt.tokens import AccessToken, Token


def assert_access_jti_matches_user_session(user, validated_token: dict) -> None:
    if not user.is_active:
        raise PermissionDenied("Account is inactive.")
    jti = validated_token.get("jti")
    if user.active_jti and jti != user.active_jti:
        raise PermissionDenied("Session expired.")


def set_active_jti_from_access_token(user, access: str | Token) -> None:
    if isinstance(access, str):
        access = AccessToken(access)
    user.active_jti = str(access["jti"])
    user.save(update_fields=["active_jti"])


def clear_active_jti(user) -> None:
    user.active_jti = None
    user.save(update_fields=["active_jti"])
