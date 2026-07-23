from dj_rest_auth.registration.serializers import SocialLoginSerializer
from dj_rest_auth.serializers import UserDetailsSerializer as DJRestAuthUserDetailsSerializer
from django.db.models import prefetch_related_objects
from rest_framework import serializers
from rest_framework.exceptions import PermissionDenied

from ats.users.permissions import (
    StaffInvitePendingError,
    ensure_candidate_email_allowed,
    ensure_candidate_portal_user,
)
from ats.users.services.roles import get_user_role_key
from ats.users.services.staff_auth import authenticate_staff_with_google


class UserDetailsSerializer(DJRestAuthUserDetailsSerializer):
    permissions = serializers.SerializerMethodField()
    role = serializers.SerializerMethodField()

    class Meta(DJRestAuthUserDetailsSerializer.Meta):
        fields = (
            "id",
            "email",
            "first_name",
            "last_name",
            "role",
            "permissions",
        )

    def get_role(self, obj):
        return get_user_role_key(obj)

    def get_permissions(self, obj):
        prefetch_related_objects(
            [obj],
            "user_permissions__content_type",
            "groups__permissions__content_type",
        )
        return sorted(obj.get_all_permissions())


class StaffUserSerializer(serializers.Serializer):
    """Minimal staff directory row for assignment pickers (recruiter/interviewer)."""

    id = serializers.IntegerField(read_only=True)
    email = serializers.EmailField(read_only=True)
    first_name = serializers.CharField(read_only=True)
    last_name = serializers.CharField(read_only=True)


class StaffGoogleLoginSerializer(serializers.Serializer):
    access_token = serializers.CharField()

    def validate(self, attrs):
        try:
            attrs["user"] = authenticate_staff_with_google(attrs["access_token"])
        except StaffInvitePendingError:
            raise  # keep the helpful "accept your invitation" detail
        except PermissionDenied:
            raise PermissionDenied("Access denied.") from None
        return attrs


class StaffInvitationAcceptSerializer(serializers.Serializer):
    token = serializers.CharField()
    email = serializers.EmailField()


class CandidateGoogleLoginSerializer(SocialLoginSerializer):
    def validate(self, attrs):
        attrs = super().validate(attrs)
        user = attrs["user"]
        ensure_candidate_email_allowed(user.email)
        ensure_candidate_portal_user(user)
        return attrs
