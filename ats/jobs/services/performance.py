from django.contrib.auth import get_user_model
from django.db.models import Count

from ats.candidates.models import Application
from ats.jobs.constants import ClosureReason, RequestStatus
from ats.jobs.models import JobOpeningRequest
from ats.users.constants import GROUP_RECRUITER


class RecruiterPerformanceService:
    """Recruiter workload and outcome stats for the TA analytics screen.

    Read-only and cross-request, so unlike the other job services this one holds
    no request — it reports across every recruiter's requests at once.
    """

    def rows(self) -> list[dict]:
        """Per-recruiter workload and outcome stats.

        ponytail: aggregates each recruiter's requests in Python — recruiter
        head-count and request volume are tiny; switch to SQL grouping if either
        grows large.
        """
        recruiters = (
            get_user_model()
            .objects.filter(is_active=True, groups__name=GROUP_RECRUITER)
            .distinct()
            .order_by("first_name", "last_name", "id")
        )

        requests_by_recruiter: dict[int, list[JobOpeningRequest]] = {}
        for req in JobOpeningRequest.objects.filter(recruiter__isnull=False):
            requests_by_recruiter.setdefault(req.recruiter_id, []).append(req)

        active_candidates = dict(
            Application.objects.filter(is_active=True, request__recruiter__isnull=False)
            .values("request__recruiter")
            .annotate(n=Count("id"))
            .values_list("request__recruiter", "n")
        )

        rows = []
        for user in recruiters:
            requests = requests_by_recruiter.get(user.id, [])
            rows.append(
                {
                    "id": user.id,
                    "first_name": user.first_name,
                    "last_name": user.last_name,
                    "email": user.email,
                    "active_count": sum(
                        1 for r in requests if r.status in (RequestStatus.APPROVED, RequestStatus.POSTED)
                    ),
                    "closed_hired_count": sum(
                        1
                        for r in requests
                        if r.status == RequestStatus.CLOSED and r.closure_reason == ClosureReason.HIRED
                    ),
                    "candidate_count": active_candidates.get(user.id, 0),
                    "openings_filled": sum(r.openings_filled for r in requests),
                    "openings_total": sum(r.number_of_openings for r in requests),
                }
            )
        return rows
