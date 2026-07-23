import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { apiEndpoints } from '#/constants/apiEndpoints';
import { GET } from '#/constants/generic';
import { QUERY_KEY } from '#/constants/queryKeys';
import { performRequest } from '#/services/apiClient';
import type { PaginatedResponse } from '#/types/common/pagination.types';
import type { JobRequestStats, JobRequestsPageParams } from '#/types/jobs/jobRequest.api.types';
import type { JobOpeningRequest } from '#/types/jobs/jobRequest.types';

async function fetchJobRequestStats(): Promise<JobRequestStats> {
  return performRequest<JobRequestStats>({
    method: GET,
    url: apiEndpoints.JOB_REQUEST_STATS,
  });
}

export function useJobRequestStatsQuery() {
  return useQuery({
    queryKey: [QUERY_KEY.JOB_REQUESTS, { stats: true }],
    queryFn: fetchJobRequestStats,
  });
}

async function fetchJobRequestsPage({
  page,
  status,
  statusIn,
  search,
  mine,
}: JobRequestsPageParams): Promise<PaginatedResponse<JobOpeningRequest>> {
  return performRequest<PaginatedResponse<JobOpeningRequest>>({
    method: GET,
    url: apiEndpoints.JOB_REQUESTS,
    params: {
      page,
      ...(status ? { status } : {}),
      ...(statusIn ? { statusIn } : {}),
      ...(search ? { search } : {}),
      ...(mine ? { mine } : {}),
    },
  });
}

export function useJobRequestsPageQuery(params: JobRequestsPageParams) {
  return useQuery({
    queryKey: [
      QUERY_KEY.JOB_REQUESTS,
      { page: params.page, status: params.status, statusIn: params.statusIn, search: params.search, mine: params.mine },
    ],
    queryFn: () => fetchJobRequestsPage(params),
    placeholderData: keepPreviousData,
  });
}
