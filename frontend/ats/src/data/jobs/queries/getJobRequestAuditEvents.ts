import { useQuery } from '@tanstack/react-query';

import { apiEndpoints } from '#/constants/apiEndpoints';
import { GET, TYPE_OF } from '#/constants/generic';
import { QUERY_KEY } from '#/constants/queryKeys';
import { performRequest } from '#/services/apiClient';
import type { PaginatedResponse } from '#/types/common/pagination.types';
import type { JobAuditEvent } from '#/types/jobs/jobAuditEvent.types';

function isPaginatedAuditEvents(data: object): data is PaginatedResponse<JobAuditEvent> {
  return 'results' in data && Array.isArray((data as PaginatedResponse<JobAuditEvent>).results);
}

async function fetchJobRequestAuditEvents(id: number): Promise<JobAuditEvent[]> {
  const data = await performRequest<unknown>({
    method: GET,
    url: apiEndpoints.JOB_REQUEST_AUDIT_EVENTS(id),
  });
  // camelKeys from the axios interceptor converts top-level arrays into {0:…,1:…} objects.
  if (Array.isArray(data)) return data as JobAuditEvent[];
  if (data && typeof data === TYPE_OF.OBJECT) {
    if (isPaginatedAuditEvents(data)) return data.results;
    return Object.values(data) as JobAuditEvent[];
  }
  return [];
}

export function useJobRequestAuditEventsQuery(id: number | undefined, enabled: boolean) {
  return useQuery({
    queryKey: [QUERY_KEY.JOB_REQUEST_AUDIT_EVENTS, id],
    queryFn: () => fetchJobRequestAuditEvents(id!),
    enabled: enabled && id != null && !Number.isNaN(id),
  });
}
