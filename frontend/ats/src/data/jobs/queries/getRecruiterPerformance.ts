import { useQuery } from '@tanstack/react-query';

import { apiEndpoints } from '#/constants/apiEndpoints';
import { GET, TYPE_OF } from '#/constants/generic';
import { QUERY_KEY } from '#/constants/queryKeys';
import { performRequest } from '#/services/apiClient';
import type { RecruiterPerformanceRow } from '#/types/ta/recruiterPerformance.types';

async function fetchRecruiterPerformance(): Promise<RecruiterPerformanceRow[]> {
  const data = await performRequest<RecruiterPerformanceRow[]>({
    method: GET,
    url: apiEndpoints.RECRUITER_PERFORMANCE,
  });
  if (Array.isArray(data)) return data as RecruiterPerformanceRow[];
  if (data && typeof data === TYPE_OF.OBJECT) return Object.values(data) as RecruiterPerformanceRow[];
  return [];
}

export function useRecruiterPerformanceQuery() {
  return useQuery({
    queryKey: [QUERY_KEY.RECRUITER_PERFORMANCE],
    queryFn: fetchRecruiterPerformance,
  });
}
