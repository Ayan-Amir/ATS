from rest_framework import serializers

from ats.core.models import Image


class ImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Image
        fields = ["id", "file"]
        read_only_fields = ["id"]
