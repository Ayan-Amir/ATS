import { useQuery } from '@tanstack/react-query';

import { apiEndpoints } from '#/constants/apiEndpoints';
import { GET } from '#/constants/generic';
import { QUERY_KEY } from '#/constants/queryKeys';
import { performRequest } from '#/services/apiClient';
import type { JobOpeningRequest } from '#/types/jobs/jobRequest.types';

async function fetchJobRequest(id: number): Promise<JobOpeningRequest> {
  return performRequest<JobOpeningRequest>({
    method: GET,
    url: apiEndpoints.JOB_REQUEST(id),
  });
}

export function useJobRequestQuery(id: number | undefined) {
  return useQuery({
    queryKey: [QUERY_KEY.JOB_REQUEST, id],
    queryFn: () => fetchJobRequest(id!),
    enabled: id != null && !Number.isNaN(id),
  });
}
