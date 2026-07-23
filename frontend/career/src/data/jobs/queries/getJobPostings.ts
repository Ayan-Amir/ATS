import { useQuery } from '@tanstack/react-query';

import { apiEndpoints } from '#/constants/apiEndpoints';
import { GET } from '#/constants/generic';
import { QUERY_KEY } from '#/constants/queryKeys';
import { performRequest } from '#/services/apiClient';
import type { JobPosting, JobPostingsPage } from '#/types/jobs/jobPosting.types';

async function fetchJobPostings(): Promise<JobPosting[]> {
  const data = await performRequest<JobPostingsPage>({
    method: GET,
    url: apiEndpoints.JOB_POSTINGS,
    params: { pageSize: 100 },
  });
  return data.results;
}

export function useJobPostingsQuery() {
  return useQuery({
    queryKey: [QUERY_KEY.JOB_POSTINGS],
    queryFn: fetchJobPostings,
  });
}
