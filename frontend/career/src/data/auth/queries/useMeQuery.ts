'use client';

import { useQuery } from '@tanstack/react-query';

import { apiEndpoints } from '#/constants/apiEndpoints';
import { GET } from '#/constants/generic';
import { QUERY_KEY } from '#/constants/queryKeys';
import { performRequest } from '#/services/apiClient';
import type { CandidateUser } from '#/types/auth/candidateUser.types';

async function fetchMe(): Promise<CandidateUser> {
  return performRequest<CandidateUser>({
    method: GET,
    url: apiEndpoints.AUTH_ME,
  });
}

export function useMeQuery(enabled = true) {
  return useQuery({
    queryKey: [QUERY_KEY.AUTH, QUERY_KEY.ME],
    queryFn: fetchMe,
    enabled,
  });
}
