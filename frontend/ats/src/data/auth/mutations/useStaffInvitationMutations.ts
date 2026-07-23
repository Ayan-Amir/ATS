import { useMutation } from '@tanstack/react-query';

import { apiEndpoints } from '#/constants/apiEndpoints';
import { POST } from '#/constants/generic';
import { performRequest } from '#/services/apiClient';
import type { StaffInvitationAcceptPayload, StaffInvitationMutationOptions } from '#/types/auth/staffInvitation.types';
import type { ApiDetailResponse } from '#/types/auth/staffUser.types';

export function useStaffInvitationMutations({ onAcceptSuccess, onAcceptError }: StaffInvitationMutationOptions = {}) {
  const acceptInvitation = useMutation({
    mutationFn: (payload: StaffInvitationAcceptPayload) =>
      performRequest<ApiDetailResponse, StaffInvitationAcceptPayload>({
        method: POST,
        url: apiEndpoints.AUTH_STAFF_ACCEPT_INVITATION,
        payload,
      }),
    onSuccess: onAcceptSuccess,
    onError: onAcceptError,
  });

  return { acceptInvitation };
}
