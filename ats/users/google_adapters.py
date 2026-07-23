import requests
from allauth.socialaccount.providers.google.views import GoogleOAuth2Adapter
from allauth.socialaccount.providers.oauth2.client import OAuth2Error


class GoogleAccessTokenOAuth2Adapter(GoogleOAuth2Adapter):
    def complete_login(self, request, app, token, response, **kwargs):
        access = getattr(token, "token", None) or token
        if not access:
            raise OAuth2Error("Missing access token")
        userinfo = requests.get(
            "https://www.googleapis.com/oauth2/v3/userinfo",
            headers={"Authorization": f"Bearer {access}"},
            timeout=30,
        )
        if not userinfo.ok:
            raise OAuth2Error("Invalid access token")
        return self.get_provider().sociallogin_from_response(request, userinfo.json())
