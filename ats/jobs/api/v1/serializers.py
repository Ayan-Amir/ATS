from django.db import transaction
from rest_framework import serializers

from ats.core.models import Image
from ats.jobs.constants import ClosureReason, RequestStatus, Verdict
from ats.jobs.models import (
    ApplicationQuestion,
    DimensionRating,
    EvaluationDimension,
    InterviewRound,
    JobAuditEvent,
    JobOpeningRequest,
    JobPosting,
    JobRequestQuestion,
    Scorecard,
)


class ApprovalInputSerializer(serializers.Serializer):
    """TA Manager approval payload (JC-004)."""

    recruiter = serializers.IntegerField()
    budget_salary_band = serializers.CharField(max_length=255)
    recruitment_strategy = serializers.CharField(max_length=2000)


class RequestRevisionSerializer(serializers.Serializer):
    comment = serializers.CharField(max_length=2000)

    def validate_comment(self, value):
        if not value.strip():
            raise serializers.ValidationError("A comment is required.")
        return value


class ReassignInterviewerSerializer(serializers.Serializer):
    round = serializers.IntegerField()
    interviewer = serializers.IntegerField()


class CloseRequestSerializer(serializers.Serializer):
    reason = serializers.ChoiceField(choices=ClosureReason.choices)


class JobAuditEventSerializer(serializers.ModelSerializer):
    actor_name = serializers.SerializerMethodField()

    class Meta:
        model = JobAuditEvent
        fields = ["id", "event_type", "actor", "actor_name", "comment", "before", "after", "created_at"]
        read_only_fields = fields

    def get_actor_name(self, obj):
        if obj.actor is None:
            return None
        return obj.actor.get_full_name() or obj.actor.email


class ApplicationQuestionSerializer(serializers.ModelSerializer):
    """Default application question managed via the Question Bank (TA Manager)."""

    class Meta:
        model = ApplicationQuestion
        fields = ["id", "label", "field_type", "is_required", "order", "created", "modified"]
        read_only_fields = ["id", "created", "modified"]

    def validate_label(self, value):
        label = value.strip()
        if not label:
            raise serializers.ValidationError("Question text is required.")
        return label


class JobRequestQuestionSerializer(serializers.ModelSerializer):
    """A single application question attached to a job request."""

    id = serializers.IntegerField(required=False)

    class Meta:
        model = JobRequestQuestion
        fields = ["id", "label", "field_type", "requirement", "order"]


class EvaluationDimensionSerializer(serializers.ModelSerializer):
    id = serializers.IntegerField(required=False)

    class Meta:
        model = EvaluationDimension
        fields = ["id", "name", "order"]


class InterviewRoundSerializer(serializers.ModelSerializer):
    id = serializers.IntegerField(required=False)
    dimensions = EvaluationDimensionSerializer(many=True, required=False)

    class Meta:
        model = InterviewRound
        fields = ["id", "name", "order", "dimensions"]


class JobOpeningRequestSerializer(serializers.ModelSerializer):
    """HM create/update of a request with nested rounds + dimensions (JC-003).

    Approval-stage fields (recruiter, recruitment_strategy) are read-only for the
    HM but writable by a TA Manager (ats_job_manage_all) — e.g. reassigning a
    recruiter after approval — enforced in validate().
    """

    rounds = InterviewRoundSerializer(many=True, required=False)
    application_questions = JobRequestQuestionSerializer(many=True, required=False)
    applications_count = serializers.SerializerMethodField()
    cover_image = serializers.PrimaryKeyRelatedField(
        queryset=Image.objects.all(), required=False, allow_null=True
    )

    class Meta:
        model = JobOpeningRequest
        fields = [
            "id",
            "title",
            "description",
            "department",
            "employment_type",
            "reason_for_hiring",
            "years_of_experience",
            "number_of_openings",
            "openings_filled",
            "urgency",
            "budget_min",
            "budget_max",
            "status",
            "budget_salary_band",
            "recruitment_strategy",
            "recruiter",
            "approved_by",
            "approved_at",
            "closure_reason",
            "assessment_enabled",
            "assessment_description",
            "assessment_url",
            "assessment_instructions",
            "referral_reward_enabled",
            "posting_visibility",
            "hiring_workflow",
            "confirmation_email",
            "display_priority",
            "cover_image",
            "rounds",
            "application_questions",
            "applications_count",
            "created",
            "modified",
        ]
        read_only_fields = [
            "status",
            "openings_filled",
            "budget_salary_band",
            "approved_by",
            "approved_at",
            "closure_reason",
            "created",
            "modified",
        ]

    def get_applications_count(self, obj):
        # ponytail: one COUNT query per row; fine at page size 10 — annotate the
        # queryset if list sizes grow.
        return obj.applications.count()

    def to_representation(self, instance):
        data = super().to_representation(instance)
        if instance.cover_image_id:
            data["cover_image"] = instance.cover_image.file.url
        return data

    def validate(self, attrs):
        if "budget_min" in attrs or "budget_max" in attrs:
            request = self.context.get("request")
            if not (request and request.user.has_perm("core.ats_bdg_manage")):
                raise serializers.ValidationError("You do not have permission to set the budget.")
        if "recruiter" in attrs or "recruitment_strategy" in attrs:
            request = self.context.get("request")
            if not (request and request.user.has_perm("core.ats_job_manage_all")):
                raise serializers.ValidationError(
                    "Only a Talent Acquisition Manager can assign a recruiter or set the recruitment strategy."
                )
        budget_min = attrs.get("budget_min", getattr(self.instance, "budget_min", None))
        budget_max = attrs.get("budget_max", getattr(self.instance, "budget_max", None))
        if budget_min is not None and budget_max is not None and budget_min > budget_max:
            raise serializers.ValidationError("Minimum budget cannot exceed maximum budget.")
        return attrs

    def _write_rounds(self, request, rounds_data):
        request.rounds.all().delete()
        for round_data in rounds_data:
            dimensions_data = round_data.pop("dimensions", [])
            round_data.pop("id", None)
            round_obj = InterviewRound.objects.create(request=request, **round_data)
            for dim in dimensions_data:
                dim.pop("id", None)
                EvaluationDimension.objects.create(round=round_obj, **dim)

    def _write_questions(self, request, questions_data):
        request.application_questions.all().delete()
        for question_data in questions_data:
            question_data.pop("id", None)
            JobRequestQuestion.objects.create(request=request, **question_data)

    @transaction.atomic
    def create(self, validated_data):
        rounds_data = validated_data.pop("rounds", [])
        questions_data = validated_data.pop("application_questions", [])
        request = JobOpeningRequest.objects.create(**validated_data)
        self._write_rounds(request, rounds_data)
        self._write_questions(request, questions_data)
        return request

    @transaction.atomic
    def update(self, instance, validated_data):
        rounds_data = validated_data.pop("rounds", None)
        questions_data = validated_data.pop("application_questions", None)
        if validated_data or rounds_data is not None or questions_data is not None:
            request = self.context.get("request")
            is_manager_edit = (
                instance.status == RequestStatus.PENDING_APPROVAL
                and request is not None
                and request.user.has_perm("core.ats_job_manage_all")
            )
            if instance.status not in (RequestStatus.DRAFT, RequestStatus.REVISION_REQUESTED) and not is_manager_edit:
                raise serializers.ValidationError("A request can only be edited while draft or in revision.")
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if rounds_data is not None:
            self._write_rounds(instance, rounds_data)
        if questions_data is not None:
            self._write_questions(instance, questions_data)
        return instance


class JobPostingSerializer(serializers.ModelSerializer):
    """Public posting (JC-008): confidential fields (budget/salary band)
    excluded, with a candidate-facing disclosure note.
    """

    job_card = serializers.SerializerMethodField()
    disclosure = serializers.SerializerMethodField()
    number_of_openings = serializers.IntegerField(source="request.number_of_openings", read_only=True)
    openings_filled = serializers.IntegerField(source="request.openings_filled", read_only=True)
    assessment_required = serializers.BooleanField(source="request.assessment_enabled", read_only=True)

    class Meta:
        model = JobPosting
        fields = [
            "id",
            "request",
            "is_active",
            "created",
            "job_card",
            "disclosure",
            "number_of_openings",
            "openings_filled",
            "assessment_required",
        ]
        read_only_fields = fields

    def get_job_card(self, obj):
        return {"title": obj.request.title, "description": obj.request.description}

    def get_disclosure(self, obj):
        return "Job details may be updated after you apply."


class DimensionRatingInputSerializer(serializers.Serializer):
    dimension = serializers.IntegerField()
    rating = serializers.IntegerField(min_value=1, max_value=5)


class ScorecardSubmitSerializer(serializers.Serializer):
    """Interviewer scorecard submission (JC-009). Verdict is required."""

    round = serializers.IntegerField()
    verdict = serializers.ChoiceField(choices=Verdict.choices)
    ratings = DimensionRatingInputSerializer(many=True, required=False, default=list)


class DimensionRatingSerializer(serializers.ModelSerializer):
    class Meta:
        model = DimensionRating
        fields = ["id", "dimension", "rating"]


class ScorecardSerializer(serializers.ModelSerializer):
    round_average = serializers.ReadOnlyField()
    ratings = DimensionRatingSerializer(many=True, read_only=True)

    class Meta:
        model = Scorecard
        fields = [
            "id",
            "application",
            "round",
            "interviewer",
            "verdict",
            "round_average",
            "ratings",
            "created",
        ]
        read_only_fields = fields
