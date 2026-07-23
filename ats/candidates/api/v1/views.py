from rest_framework.generics import (
    GenericAPIView,
    ListCreateAPIView,
    RetrieveAPIView,
    get_object_or_404,
)
from rest_framework.response import Response

from ats.candidates.api.v1.serializers import (
    ApplicationSerializer,
    MoveApplicationSerializer,
    StageTransitionSerializer,
)
from ats.candidates.choices import TransitionTrigger
from ats.candidates.models import Application, Stage
from ats.candidates.services.pipeline import move_application
from ats.jobs.api.v1.serializers import ScorecardSerializer, ScorecardSubmitSerializer
from ats.jobs.models import InterviewRound
from ats.jobs.services.closure import ClosureService
from ats.jobs.services.scorecards import ScorecardService

APPLICATION_QUERYSET = Application.objects.all().select_related("current_stage", "request")


class ApplicationListCreateView(ListCreateAPIView):
    """Candidate pipeline applications: assigned-view list plus creation."""

    queryset = APPLICATION_QUERYSET
    serializer_class = ApplicationSerializer
    permission_map = {
        "get": "ats_app_view_assigned",
        "post": "ats_kan_manage",
    }


class ApplicationDetailView(RetrieveAPIView):
    """Single application for the pipeline board."""

    queryset = APPLICATION_QUERYSET
    serializer_class = ApplicationSerializer
    permission_map = {"get": "ats_app_view_assigned"}


class ApplicationMoveView(GenericAPIView):
    """Recruiter manually moves an application to a stage (PRD §4.7)."""

    queryset = APPLICATION_QUERYSET
    serializer_class = ApplicationSerializer
    permission_map = {"post": "ats_kan_manage"}

    def post(self, request, pk=None):
        application = self.get_object()
        payload = MoveApplicationSerializer(data=request.data)
        payload.is_valid(raise_exception=True)
        to_stage = get_object_or_404(Stage, pk=payload.validated_data["to_stage"], request=application.request)
        move_application(
            application,
            to_stage,
            actor=request.user,
            trigger=TransitionTrigger.MANUAL,
            reason=payload.validated_data.get("reason", ""),
        )
        return Response(self.get_serializer(application).data)


class ApplicationMarkHiredView(GenericAPIView):
    """Recruiter marks an application as hired."""

    queryset = APPLICATION_QUERYSET
    serializer_class = ApplicationSerializer
    permission_map = {"post": "ats_kan_manage"}

    def post(self, request, pk=None):
        application = self.get_object()
        ClosureService.for_application(application, actor=request.user).mark_hired(application)
        return Response(self.get_serializer(application).data)


class ApplicationSubmitScorecardView(GenericAPIView):
    """Interviewer submits a verdict for a round (JC-009 → auto-move JC-010)."""

    queryset = APPLICATION_QUERYSET
    permission_map = {"post": "ats_scr_submit_own"}

    def post(self, request, pk=None):
        application = self.get_object()
        payload = ScorecardSubmitSerializer(data=request.data)
        payload.is_valid(raise_exception=True)
        round_obj = get_object_or_404(
            InterviewRound, pk=payload.validated_data["round"], request=application.request
        )
        scorecard = ScorecardService(round_obj, request.user).submit(
            application=application,
            verdict=payload.validated_data["verdict"],
            ratings=payload.validated_data.get("ratings", []),
        )
        return Response(ScorecardSerializer(scorecard).data)


class ApplicationTransitionsView(GenericAPIView):
    """Stage transition history for one application."""

    queryset = APPLICATION_QUERYSET
    permission_map = {"get": "ats_kan_view"}

    def get(self, request, pk=None):
        application = self.get_object()
        return Response(StageTransitionSerializer(application.transitions.all(), many=True).data)
