'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { MESSAGES, ROUTES } from '#/constants';
import { useAuth } from '#/context';

export function useHome() {
  const router = useRouter();
  const { user, isBootstrapping, ensureSession, logout } = useAuth();

  useEffect(() => {
    ensureSession();
  }, [ensureSession]);

  const handleGetStartedClick = () => router.push(ROUTES.AUTH);

  const handleSignOutClick = () => {
    void logout();
  };

  return {
    user,
    isBootstrapping,
    getStartedLabel: MESSAGES.AUTH.GET_STARTED_LABEL,
    signOutLabel: MESSAGES.AUTH.SIGN_OUT_LABEL,
    signedInAsLabel: MESSAGES.AUTH.SIGNED_IN_AS,
    handleGetStartedClick,
    handleSignOutClick,
  };
}
