from rest_framework import serializers

from ats.candidates.models import Application, Stage, StageTransition


class StageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Stage
        fields = ["id", "name", "order", "kind", "round"]
        read_only_fields = fields


class ApplicationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Application
        fields = ["id", "request", "candidate", "current_stage", "is_active", "is_hired", "created", "modified"]
        read_only_fields = ["current_stage", "is_active", "is_hired", "created", "modified"]


class PipelineApplicationSerializer(serializers.ModelSerializer):
    """Board-card shape for the read-only pipeline screen: candidate display
    name plus per-round verdicts, so the frontend never fetches users or
    scorecards separately."""

    candidate_name = serializers.SerializerMethodField()
    scorecards = serializers.SerializerMethodField()

    class Meta:
        model = Application
        fields = ["id", "candidate", "candidate_name", "current_stage", "is_active", "is_hired", "scorecards", "created"]
        read_only_fields = fields

    def get_candidate_name(self, obj):
        full_name = f"{obj.candidate.first_name} {obj.candidate.last_name}"
        return full_name or obj.candidate.email

    def get_scorecards(self, obj):
        return [{"round": sc.round_id, "verdict": sc.verdict} for sc in obj.scorecards.all()]


class StageTransitionSerializer(serializers.ModelSerializer):
    class Meta:
        model = StageTransition
        fields = ["id", "from_stage", "to_stage", "actor", "trigger", "reason", "created_at"]
        read_only_fields = fields


class MoveApplicationSerializer(serializers.Serializer):
    to_stage = serializers.IntegerField()
    reason = serializers.CharField(allow_blank=True, required=False, default="")
