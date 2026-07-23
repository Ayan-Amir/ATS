import { useEffect, useRef, useState } from 'react';

import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';

import { MESSAGES, ROUTES } from '#/constants';
import { useStaffInvitationMutations } from '#/data/auth/mutations/useStaffInvitationMutations';
import type { StaffInvitationAcceptStatus, UseAcceptStaffInvitationResult } from '#/types/auth/staffInvitation.types';
import { getApiErrorMessage } from '#/utils/authErrors';

export function useAcceptStaffInvitation(): UseAcceptStaffInvitationResult {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const handleContinueToLogin = () => navigate(ROUTES.AUTH, { replace: true });

  const handleAcceptSuccess = () => {
    toast.success(MESSAGES.AUTH.INVITE_ACCEPT_SUCCESS);
    handleContinueToLogin();
  };

  const handleAcceptError = (error: unknown) =>
    toast.error(getApiErrorMessage(error, MESSAGES.AUTH.INVITE_ACCEPT_ERROR));

  const { acceptInvitation } = useStaffInvitationMutations({
    onAcceptSuccess: handleAcceptSuccess,
    onAcceptError: handleAcceptError,
  });
  const { mutateAsync } = acceptInvitation;

  const token = searchParams.get('token') ?? '';
  const email = searchParams.get('email') ?? '';
  const hasParams = Boolean(token && email);

  const [result, setResult] = useState<{ status: StaffInvitationAcceptStatus; errorMessage: string | null }>({
    status: 'pending',
    errorMessage: null,
  });
  const hasFiredRef = useRef(false);

  useEffect(() => {
    if (!hasParams) {
      setResult({ status: 'invalid', errorMessage: null });
      return;
    }
    if (hasFiredRef.current) return;
    hasFiredRef.current = true;

    mutateAsync({ token, email })
      .then(() => setResult({ status: 'success', errorMessage: null }))
      .catch(error => {
        setResult({ status: 'error', errorMessage: getApiErrorMessage(error, MESSAGES.AUTH.INVITE_ACCEPT_ERROR) });
      });
  }, [hasParams, token, email, mutateAsync]);

  const messageByStatus: Record<StaffInvitationAcceptStatus, string> = {
    pending: MESSAGES.AUTH.INVITE_ACCEPT_PENDING,
    success: MESSAGES.AUTH.INVITE_ACCEPT_SUCCESS,
    invalid: MESSAGES.AUTH.INVITE_ACCEPT_MISSING_PARAMS,
    error: result.errorMessage ?? MESSAGES.AUTH.INVITE_ACCEPT_ERROR,
  };

  return {
    status: result.status,
    message: messageByStatus[result.status],
    handleContinueToLogin,
  };
}
