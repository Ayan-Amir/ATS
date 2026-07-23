import logging
from urllib.parse import urlencode

import requests
from django.conf import settings

from ats.users.emails import render_staff_invitation_email

logger = logging.getLogger(__name__)

BREVO_TRANSACTIONAL_EMAIL_URL = "https://api.brevo.com/v3/smtp/email"
DEFAULT_TIMEOUT_SECONDS = 30


class BrevoClientError(Exception):
    """Brevo API call failed or the client is not configured."""


class BrevoClient:
    """Transactional email via Brevo REST API (not wired to Celery yet)."""

    def __init__(
        self,
        *,
        api_key: str | None = None,
        sender_name: str | None = None,
        sender_email: str | None = None,
        timeout: int = DEFAULT_TIMEOUT_SECONDS,
    ) -> None:
        self._api_key = api_key if api_key is not None else settings.BREVO_API_KEY or ""
        self._sender_name = sender_name if sender_name is not None else settings.BREVO_SENDER_NAME
        self._sender_email = sender_email if sender_email is not None else settings.BREVO_SENDER_EMAIL
        self._timeout = timeout

    def _auth_headers(self) -> dict[str, str]:
        return {"api-key": self._api_key, "Content-Type": "application/json"}

    def send_html_email(
        self,
        *,
        to_email: str,
        subject: str,
        html_content: str,
    ) -> bool:
        if not self._api_key:
            logger.warning("BREVO_API_KEY not set; skipping email to %s", to_email)
            return False
        if not self._sender_email:
            logger.warning("BREVO_SENDER_EMAIL not set; skipping email to %s", to_email)
            return False

        payload = {
            "sender": {"name": self._sender_name, "email": self._sender_email},
            "to": [{"email": to_email}],
            "subject": subject,
            "htmlContent": html_content,
        }
        response = requests.post(
            BREVO_TRANSACTIONAL_EMAIL_URL,
            json=payload,
            headers=self._auth_headers(),
            timeout=self._timeout,
        )
        if not response.ok:
            logger.error("Brevo API %s: %s", response.status_code, response.text)
            raise BrevoClientError(f"Brevo send failed with status {response.status_code}")
        return True

    def send_staff_invitation_email(self, *, to_email: str, activation_token: str) -> bool:
        base_url = (settings.STAFF_ACTIVATION_BASE_URL or "").rstrip("/")
        if not base_url:
            logger.warning("STAFF_ACTIVATION_BASE_URL not set; skipping Brevo send for %s", to_email)
            return False

        query = urlencode({"token": activation_token, "email": to_email})
        link = f"{base_url}?{query}"
        return self.send_html_email(
            to_email=to_email,
            subject="Activate your Cogent ATS account",
            html_content=render_staff_invitation_email(link),
        )
