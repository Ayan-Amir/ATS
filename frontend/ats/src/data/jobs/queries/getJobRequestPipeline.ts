import { useQuery } from '@tanstack/react-query';

import { apiEndpoints } from '#/constants/apiEndpoints';
import { GET } from '#/constants/generic';
import { QUERY_KEY } from '#/constants/queryKeys';
import { performRequest } from '#/services/apiClient';
import type { JobRequestPipeline } from '#/types/candidates/pipeline.types';

async function fetchJobRequestPipeline(id: number): Promise<JobRequestPipeline> {
  return performRequest<JobRequestPipeline>({
    method: GET,
    url: apiEndpoints.JOB_REQUEST_PIPELINE(id),
  });
}

export function useJobRequestPipelineQuery(id: number | undefined) {
  return useQuery({
    queryKey: [QUERY_KEY.JOB_REQUEST_PIPELINE, id],
    queryFn: () => fetchJobRequestPipeline(id!),
    enabled: id != null && !Number.isNaN(id),
  });
}
