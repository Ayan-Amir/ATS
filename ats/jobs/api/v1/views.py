import logging

from django.contrib.auth import get_user_model
from django.db.models import Count
from django_filters import rest_framework as filters
from rest_framework.exceptions import PermissionDenied
from rest_framework.generics import (
    GenericAPIView,
    ListAPIView,
    ListCreateAPIView,
    RetrieveAPIView,
    RetrieveUpdateDestroyAPIView,
    get_object_or_404,
)
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from ats.candidates.api.v1.serializers import PipelineApplicationSerializer, StageSerializer
from ats.core.paginations import NoPagination
from ats.jobs.api.v1.serializers import (
    ApplicationQuestionSerializer,
    ApprovalInputSerializer,
    CloseRequestSerializer,
    JobAuditEventSerializer,
    JobOpeningRequestSerializer,
    JobPostingSerializer,
    ReassignInterviewerSerializer,
    RequestRevisionSerializer,
)
from ats.jobs.constants import AuditEventType, RequestStatus
from ats.jobs.models import ApplicationQuestion, InterviewRound, JobOpeningRequest, JobPosting
from ats.jobs.services.approval import ApprovalService
from ats.jobs.services.audit import AuditService
from ats.jobs.services.closure import ClosureService
from ats.jobs.services.performance import RecruiterPerformanceService

User = get_user_model()
logger = logging.getLogger("ats")


class JobOpeningRequestFilter(filters.FilterSet):
    """Lets the HM requests list page a single status at a time.

    ``?status=posted`` is validated against ``RequestStatus`` choices — an
    unknown value raises a 400 instead of silently returning an empty page.
    Omitting the param returns all statuses.
    """

    status = filters.ChoiceFilter(choices=RequestStatus.choices)
    status_in = filters.BaseInFilter(field_name="status", lookup_expr="in")
    # Lets a TA Manager (who can otherwise see everyone's requests) narrow the
    # list down to their own — e.g. drafts they authored themselves.
    mine = filters.BooleanFilter(method="filter_mine")

    class Meta:
        model = JobOpeningRequest
        fields = ["status"]

    def filter_mine(self, queryset, name, value):
        if not value:
            return queryset
        return queryset.filter(hiring_manager=self.request.user)


class JobOpeningRequestListCreateView(ListCreateAPIView):
    """HM job opening requests: own-scoped list plus draft creation."""

    serializer_class = JobOpeningRequestSerializer
    filterset_class = JobOpeningRequestFilter
    permission_map = {
        "get": "ats_job_view_own",
        "post": "ats_job_create",
    }

    def get_queryset(self):
        qs = JobOpeningRequest.objects.all().prefetch_related("rounds__dimensions", "application_questions")
        if not self.request.user.has_perm("core.ats_job_view_all"):
            qs = qs.filter(hiring_manager=self.request.user)
        if self.request.method == "GET":
            qs = self._apply_search(qs)
        return qs

    def _apply_search(self, qs):
        search = self.request.query_params.get("search", "")
        if not search:
            return qs
        return qs.filter(title__icontains=search)

    def perform_create(self, serializer):
        serializer.save(hiring_manager=self.request.user)


class JobOpeningRequestDetailView(RetrieveUpdateDestroyAPIView):
    """Single request: HM read, draft edit, and delete."""

    serializer_class = JobOpeningRequestSerializer
    permission_map = {
        "get": "ats_job_view_own",
        "put": ("ats_job_edit_draft", "ats_job_manage_all"),
        "patch": ("ats_job_edit_draft", "ats_job_manage_all"),
        "delete": ("ats_job_edit_draft", "ats_job_manage_all"),
    }

    def get_queryset(self):
        qs = JobOpeningRequest.objects.all().prefetch_related("rounds__dimensions", "application_questions")
        user = self.request.user
        if self.request.method in ("PUT", "PATCH"):
            # Users who can see every request get a clear 403 from get_object
            # when editing one they don't own, instead of a misleading 404.
            if user.has_perm("core.ats_job_view_all") or user.has_perm("core.ats_job_manage_all"):
                return qs
            return qs.filter(hiring_manager=user)
        if self.request.method == "GET" and not user.has_perm("core.ats_job_view_all"):
            return qs.filter(hiring_manager=user)
        return qs

    def get_object(self):
        obj = super().get_object()
        user = self.request.user
        if (
            self.request.method in ("PUT", "PATCH")
            and obj.hiring_manager_id != user.id
            and not user.has_perm("core.ats_job_manage_all")
        ):
            raise PermissionDenied("Only the hiring manager who created this request can edit or submit it.")
        return obj

    def perform_update(self, serializer):
        instance = serializer.instance
        user = self.request.user
        is_manager_edit = instance.hiring_manager_id != user.id and user.has_perm("core.ats_job_manage_all")
        changed_fields = [f for f in serializer.validated_data if f != "rounds"]
        before = {f: getattr(instance, f) for f in changed_fields} if is_manager_edit else None
        serializer.save()
        if is_manager_edit:
            AuditService(instance).record_event(
                event_type=AuditEventType.MANAGER_EDITED,
                actor=user,
                before=before,
                after={f: getattr(instance, f) for f in changed_fields},
            )

    def perform_destroy(self, instance):
        user = self.request.user
        if instance.hiring_manager != user and not user.has_perm("core.ats_job_manage_all"):
            raise PermissionDenied("You are not allowed to delete another user's job request.")
        # The hiring manager may delete their own request in any status, including
        # approved or posted.
        instance.delete()


class JobOpeningRequestSubmitView(GenericAPIView):
    """Submit a draft (or resubmit a revision) for TA approval (JC-006)."""

    serializer_class = JobOpeningRequestSerializer
    permission_map = {"post": "ats_job_submit"}

    def get_queryset(self):
        qs = JobOpeningRequest.objects.all().prefetch_related("rounds__dimensions")
        user = self.request.user
        # Users who can see every request get a clear 403 from get_object
        # when submitting one they don't own, instead of a misleading 404.
        if user.has_perm("core.ats_job_view_all") or user.has_perm("core.ats_job_manage_all"):
            return qs
        return qs.filter(hiring_manager=user)

    def get_object(self):
        obj = super().get_object()
        user = self.request.user
        if obj.hiring_manager_id != user.id and not user.has_perm("core.ats_job_manage_all"):
            raise PermissionDenied("Only the hiring manager who created this request can edit or submit it.")
        return obj

    def post(self, request, pk=None):
        obj = self.get_object()
        ApprovalService(obj, actor=request.user).submit_for_approval()
        return Response(self.get_serializer(obj).data)


class JobOpeningRequestApproveView(GenericAPIView):
    """TA approves a pending request and assigns a recruiter."""

    queryset = JobOpeningRequest.objects.all().prefetch_related("rounds__dimensions")
    serializer_class = JobOpeningRequestSerializer
    permission_map = {"post": ["ats_job_approve", "ats_job_view_own"]}

    def post(self, request, pk=None):
        obj = self.get_object()
        payload = ApprovalInputSerializer(data=request.data)
        payload.is_valid(raise_exception=True)
        data = payload.validated_data

        recruiter = get_object_or_404(User, pk=data["recruiter"])
        ApprovalService(obj, actor=request.user).approve(
            recruiter=recruiter,
            budget_salary_band=data["budget_salary_band"],
            recruitment_strategy=data.get("recruitment_strategy", ""),
        )
        return Response(self.get_serializer(obj).data)


class JobOpeningRequestRequestRevisionView(GenericAPIView):
    """TA sends a pending request back to the HM with a revision comment."""

    queryset = JobOpeningRequest.objects.all().prefetch_related("rounds__dimensions")
    serializer_class = JobOpeningRequestSerializer
    permission_map = {"post": ["ats_job_request_revision", "ats_job_view_own"]}

    def post(self, request, pk=None):
        obj = self.get_object()
        payload = RequestRevisionSerializer(data=request.data)
        payload.is_valid(raise_exception=True)
        ApprovalService(obj, actor=request.user).request_revision(payload.validated_data["comment"])
        return Response(self.get_serializer(obj).data)


class JobOpeningRequestReassignInterviewerView(GenericAPIView):
    """Recruiter swaps the interviewer on one of their request's rounds."""

    serializer_class = JobOpeningRequestSerializer
    permission_map = {"post": "ats_job_assign_interviewer"}

    def get_queryset(self):
        return (
            JobOpeningRequest.objects.all()
            .prefetch_related("rounds__dimensions")
            .filter(recruiter=self.request.user)
        )

    def post(self, request, pk=None):
        obj = self.get_object()
        payload = ReassignInterviewerSerializer(data=request.data)
        payload.is_valid(raise_exception=True)
        round_obj = get_object_or_404(InterviewRound, pk=payload.validated_data["round"], request=obj)
        interviewer = get_object_or_404(User, pk=payload.validated_data["interviewer"])
        ApprovalService(obj, actor=request.user).reassign_interviewer(round_obj, interviewer)
        return Response(self.get_serializer(obj).data)


class JobOpeningRequestCloseView(GenericAPIView):
    """Recruiter closes one of their own requests with a reason."""

    serializer_class = JobOpeningRequestSerializer
    permission_map = {"post": "ats_post_close"}

    def get_queryset(self):
        return (
            JobOpeningRequest.objects.all()
            .prefetch_related("rounds__dimensions")
            .filter(recruiter=self.request.user)
        )

    def post(self, request, pk=None):
        obj = self.get_object()
        payload = CloseRequestSerializer(data=request.data)
        payload.is_valid(raise_exception=True)
        ClosureService(obj, actor=request.user).close(payload.validated_data["reason"])
        return Response(self.get_serializer(obj).data)


class JobOpeningRequestAuditEventsView(GenericAPIView):
    """Audit trail for a request (revision comments, status changes)."""

    permission_map = {"get": "ats_job_view_own"}

    def get_queryset(self):
        qs = JobOpeningRequest.objects.all()
        # Owners may read their own request's audit trail (revision comments);
        # the staff-wide audit permission still unlocks everything else.
        if not self.request.user.has_perm("core.ats_aud_view"):
            return qs.filter(hiring_manager=self.request.user)
        return qs

    def get(self, request, pk=None):
        obj = self.get_object()
        return Response(JobAuditEventSerializer(obj.audit_events.all(), many=True).data)


class JobOpeningRequestPipelineView(GenericAPIView):
    """Read-only pipeline board: the request's stages plus its applications."""

    queryset = JobOpeningRequest.objects.all()
    permission_map = {"get": "ats_kan_view"}

    def get(self, request, pk=None):
        obj = self.get_object()
        applications = (
            obj.applications.select_related("candidate", "current_stage")
            .prefetch_related("scorecards")
            .order_by("created")
        )
        return Response(
            {
                "stages": StageSerializer(obj.stages.all(), many=True).data,
                "applications": PipelineApplicationSerializer(applications, many=True).data,
            }
        )


class JobOpeningRequestStatsView(APIView):
    """Request counts per status for the HM/TA overview stat cards."""

    permission_map = {"get": "ats_job_view_own"}

    def get(self, request):
        qs = JobOpeningRequest.objects.all()
        if not request.user.has_perm("core.ats_job_view_all"):
            qs = qs.filter(hiring_manager=request.user)
        counts = dict(qs.order_by().values_list("status").annotate(total=Count("id")))
        return Response({value: counts.get(value, 0) for value in RequestStatus.values})


class RecruiterPerformanceView(APIView):
    """Per-recruiter stats for the Talent Acquisition Lead analytics screen."""

    permission_map = {"get": "ats_rpt_view_recruiter_perf"}

    def get(self, request):
        return Response(RecruiterPerformanceService().rows())


class ApplicationQuestionListCreateView(ListCreateAPIView):
    """Default application question bank: list plus create (TA Manager only).

    The bank is a short, fully-shown config list, so pagination is disabled to
    return every question in one page.
    """

    queryset = ApplicationQuestion.objects.all()
    serializer_class = ApplicationQuestionSerializer
    pagination_class = NoPagination
    permission_map = {
        "get": "ats_qbank_manage",
        "post": "ats_qbank_manage",
    }


class ApplicationQuestionDetailView(RetrieveUpdateDestroyAPIView):
    """Single default application question: update and delete (TA Manager only)."""

    queryset = ApplicationQuestion.objects.all()
    serializer_class = ApplicationQuestionSerializer
    permission_map = {
        "get": "ats_qbank_manage",
        "put": "ats_qbank_manage",
        "patch": "ats_qbank_manage",
        "delete": "ats_qbank_manage",
    }


class JobPostingListView(ListAPIView):
    """Public, fully-live job postings for the candidate portal (JC-008)."""

    queryset = JobPosting.objects.filter(is_active=True).select_related("request")
    serializer_class = JobPostingSerializer
    permission_classes = [AllowAny]


class JobPostingDetailView(RetrieveAPIView):
    """Single public posting."""

    queryset = JobPosting.objects.filter(is_active=True).select_related("request")
    serializer_class = JobPostingSerializer
    permission_classes = [AllowAny]
