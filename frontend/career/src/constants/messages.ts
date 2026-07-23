export const TOAST_MESSAGES = {
  GOOGLE_OAUTH_CANCELLED: 'Google sign-in was cancelled or failed.',
  GOOGLE_NO_ACCESS_TOKEN: 'Google did not return an access token.',
  GOOGLE_SIGN_IN_SUCCESS: 'Signed in successfully.',
  GOOGLE_SIGN_IN_ERROR: 'Sign-in failed. Try again.',
  SIGN_OUT_ERROR: 'Sign-out failed. Try again.',
} as const;

export const MESSAGES = {
  AUTH: {
    GOOGLE_SIGN_IN_LABEL: 'Continue with Google',
    GOOGLE_SIGN_IN_PENDING_LABEL: 'Signing in…',
    SIGNED_IN_AS: 'Signed in as',
    SIGN_OUT_LABEL: 'Sign out',
    GET_STARTED_LABEL: 'Get started',
    SIGN_IN_LABEL: 'Sign in',
  },
} as const;
