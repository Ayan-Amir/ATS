'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiEndpoints } from '#/constants/apiEndpoints';
import { POST } from '#/constants/generic';
import { QUERY_KEY } from '#/constants/queryKeys';
import { performRequest } from '#/services/apiClient';
import type { ApiDetailResponse } from '#/types/auth/candidateUser.types';

export function useCandidateAuthMutations() {
  const queryClient = useQueryClient();

  const googleLogin = useMutation({
    mutationFn: (payload: { accessToken: string }) =>
      performRequest<ApiDetailResponse, { accessToken: string }>({
        method: POST,
        url: apiEndpoints.AUTH_GOOGLE_CANDIDATE,
        payload,
      }),
  });

  const logout = useMutation({
    mutationFn: () =>
      performRequest<ApiDetailResponse>({
        method: POST,
        url: apiEndpoints.AUTH_LOGOUT,
      }),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: [QUERY_KEY.AUTH, QUERY_KEY.ME] });
    },
    onError: error => {
      void queryClient.refetchQueries({ queryKey: [QUERY_KEY.AUTH, QUERY_KEY.ME] });
    },
  });

  return { googleLogin, logout };
}
