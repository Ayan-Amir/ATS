from django.urls import path

from ats.core.api.v1.views import HealthAPIView, ImageUploadView


urlpatterns = [
    path("health/", HealthAPIView.as_view(), name="django_health_check"),
    path("images/", ImageUploadView.as_view(), name="image-upload"),
]
