import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiEndpoints } from '#/constants/apiEndpoints';
import { POST } from '#/constants/generic';
import { QUERY_KEY } from '#/constants/queryKeys';
import { performRequest } from '#/services/apiClient';
import type { ApiDetailResponse, StaffGoogleLoginPayload } from '#/types/auth/staffUser.types';

export function useStaffAuthMutations() {
  const queryClient = useQueryClient();

  const googleLogin = useMutation({
    mutationFn: (payload: StaffGoogleLoginPayload) =>
      performRequest<ApiDetailResponse, StaffGoogleLoginPayload>({
        method: POST,
        url: apiEndpoints.AUTH_GOOGLE_STAFF,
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
  });

  return { googleLogin, logout };
}
