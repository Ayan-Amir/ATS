from django.conf import settings
from django.contrib.sites.models import Site
from django.db.utils import OperationalError

from allauth.socialaccount.models import SocialApp

from ats.users.constants import SOCIAL_GOOGLE_PROVIDER


def sync_google_social_apps_from_settings() -> None:
    """Ensure allauth SocialApp rows exist for staff/candidate Google OAuth clients."""
    try:
        SocialApp.objects.exists()
    except OperationalError:
        return

    site = Site.objects.get_current()
    pairs = (
        ("Google Staff", "STAFF_GOOGLE_CLIENT_ID", "STAFF_GOOGLE_CLIENT_SECRET"),
        ("Google Candidate", "CANDIDATE_GOOGLE_CLIENT_ID", "CANDIDATE_GOOGLE_CLIENT_SECRET"),
    )
    for name, client_id_key, secret_key in pairs:
        client_id = getattr(settings, client_id_key, "") or ""
        secret = getattr(settings, secret_key, "") or ""
        if not client_id or not secret:
            continue
        app, _ = SocialApp.objects.update_or_create(
            provider=SOCIAL_GOOGLE_PROVIDER,
            client_id=client_id,
            defaults={"name": name, "secret": secret},
        )
        if not app.sites.filter(pk=site.pk).exists():
            app.sites.add(site)
