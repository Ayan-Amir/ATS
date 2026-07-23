import logging

from health_check.views import MainView
from rest_framework import status
from rest_framework.generics import GenericAPIView
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny

from ats.core.api.v1.serializers import ImageSerializer
from ats.core.permissions import ActionPermission


logger = logging.getLogger("ats")


class HealthAPIView(MainView, APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def get(self, _request, *_args, **_kwargs):
        status_code = status.HTTP_500_INTERNAL_SERVER_ERROR if self.errors else status.HTTP_200_OK
        response = self.render_to_response_json(self.plugins, status_code)
        if status_code == status.HTTP_500_INTERNAL_SERVER_ERROR:
            logger.info(f"Django health check response: {response.content}")

        return Response(status=response.status_code)


class ImageUploadView(GenericAPIView):
    """Generic image upload; returns {id, file} for use as an image_id elsewhere."""

    serializer_class = ImageSerializer
    parser_classes = [MultiPartParser, FormParser]
    permission_classes = [ActionPermission]
    permission_map = {"post": ()}

    def post(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(uploaded_by=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
