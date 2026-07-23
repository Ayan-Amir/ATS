import { useGoogleLogin } from '@react-oauth/google';
import { isAxiosError } from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

import { HTTP_STATUS, MESSAGES, ROUTES } from '#/constants';
import { useAuth } from '#/context';
import { useStaffAuthMutations } from '#/data/auth/mutations/useStaffAuthMutations';
import { getApiErrorMessage } from '#/utils/authErrors';

export function useStaffGoogleSignIn() {
  const navigate = useNavigate();
  const { refetchUser } = useAuth();
  const { googleLogin } = useStaffAuthMutations();

  const handleGoogleOAuthError = () => toast.error(MESSAGES.AUTH.GOOGLE_OAUTH_CANCELLED);

  const handleGoogleOAuthSuccess = async (tokenResponse: { access_token?: string }) => {
    const accessToken = tokenResponse.access_token;
    if (!accessToken) {
      toast.error(MESSAGES.AUTH.GOOGLE_NO_ACCESS_TOKEN);
      return;
    }

    try {
      await googleLogin.mutateAsync({ accessToken });
      await refetchUser();
      navigate(ROUTES.HOME, { replace: true });
      toast.success(MESSAGES.AUTH.GOOGLE_SIGN_IN_SUCCESS);
    } catch (error) {
      const fallback =
        isAxiosError(error) && error.response?.status === HTTP_STATUS.FORBIDDEN
          ? MESSAGES.AUTH.STAFF_ACCESS_DENIED
          : MESSAGES.AUTH.GOOGLE_SIGN_IN_ERROR;
      toast.error(getApiErrorMessage(error, fallback));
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
