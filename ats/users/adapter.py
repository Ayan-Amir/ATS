from allauth.account.adapter import DefaultAccountAdapter
from allauth.account.utils import user_email
from rest_framework.exceptions import PermissionDenied
from allauth.socialaccount.adapter import DefaultSocialAccountAdapter
from allauth.socialaccount.models import SocialApp
from django.conf import settings
from django.contrib.auth import get_user_model

from ats.users.constants import SOCIAL_GOOGLE_PORTAL_STAFF, SOCIAL_GOOGLE_PROVIDER
from ats.users.google_social_apps import sync_google_social_apps_from_settings

class CogentAccountAdapter(DefaultAccountAdapter):
    """API-only auth: inactive users get 403, not account_inactive HTML redirects."""

    def respond_user_inactive(self, request, user):
        raise PermissionDenied("Account is inactive.")


class CogentSocialAccountAdapter(DefaultSocialAccountAdapter):
    """Pick staff vs candidate Google SocialApp; link Google to existing users by email."""

    def pre_social_login(self, request, sociallogin):
        if sociallogin.is_existing:
            return
        email = (user_email(sociallogin.user) or "")
        if not email:
            return
        User = get_user_model()
        try:
            existing = User.objects.get(email__iexact=email)
        except User.DoesNotExist:
            return
        sociallogin.connect(request, existing)

    def get_app(self, request, provider, client_id=None):
        if provider == SOCIAL_GOOGLE_PROVIDER:
            if request.cogent_google_portal == SOCIAL_GOOGLE_PORTAL_STAFF:
                client_id = settings.STAFF_GOOGLE_CLIENT_ID or client_id
            else:
                client_id = settings.CANDIDATE_GOOGLE_CLIENT_ID or client_id
            try:
                return SocialApp.objects.get(provider=SOCIAL_GOOGLE_PROVIDER, client_id=client_id)
            except SocialApp.DoesNotExist:
                sync_google_social_apps_from_settings()
                return SocialApp.objects.get(provider=SOCIAL_GOOGLE_PROVIDER, client_id=client_id)
        return super().get_app(request, provider, client_id=client_id)
