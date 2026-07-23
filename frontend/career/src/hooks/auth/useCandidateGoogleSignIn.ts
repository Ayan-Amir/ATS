'use client';

import { useGoogleLogin } from '@react-oauth/google';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';

import { MESSAGES, ROUTES, TOAST_MESSAGES } from '#/constants';
import { useAuth } from '#/context';
import { useCandidateAuthMutations } from '#/data/auth/mutations/useCandidateAuthMutations';
import { getApiErrorMessage } from '#/utils/authErrors';

export function useCandidateGoogleSignIn() {
  const router = useRouter();
  const { refetchUser } = useAuth();
  const { googleLogin } = useCandidateAuthMutations();

  const handleGoogleOAuthError = () => toast.error(TOAST_MESSAGES.GOOGLE_OAUTH_CANCELLED);

  const handleGoogleOAuthSuccess = async (tokenResponse: { access_token?: string }) => {
    const accessToken = tokenResponse.access_token;
    if (!accessToken) {
      toast.error(TOAST_MESSAGES.GOOGLE_NO_ACCESS_TOKEN);
      return;
    }

    try {
      await googleLogin.mutateAsync({ accessToken });
      await refetchUser();
      router.replace(ROUTES.CAREER);
      toast.success(TOAST_MESSAGES.GOOGLE_SIGN_IN_SUCCESS);
    } catch (error) {
      toast.error(getApiErrorMessage(error, TOAST_MESSAGES.GOOGLE_SIGN_IN_ERROR));
    }
  };

  const startGoogleLogin = useGoogleLogin({
    onSuccess: handleGoogleOAuthSuccess,
    onError: handleGoogleOAuthError,
  });

  const handleSignInClick = () => startGoogleLogin();

  return {
    isPending: googleLogin.isPending,
    buttonLabel: googleLogin.isPending
      ? MESSAGES.AUTH.GOOGLE_SIGN_IN_PENDING_LABEL
      : MESSAGES.AUTH.GOOGLE_SIGN_IN_LABEL,
    handleSignInClick,
  };
}
