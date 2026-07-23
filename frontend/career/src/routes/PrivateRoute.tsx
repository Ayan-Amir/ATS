'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { ROUTES } from '#/constants';
import { useAuth } from '#/context';
import { RouteLoadingSpinner } from '#/routes/RouteLoadingSpinner';
import type { PrivateRouteProps } from '#/types/routes.types';

export function PrivateRoute({ children }: PrivateRouteProps) {
  const { user, isBootstrapping, ensureSession } = useAuth();
  const router = useRouter();

  useEffect(() => {
    ensureSession();
  }, [ensureSession]);

  useEffect(() => {
    if (!isBootstrapping && !user) {
      router.replace(ROUTES.AUTH);
    }
  }, [isBootstrapping, user, router]);

  if (isBootstrapping) return <RouteLoadingSpinner />;

  if (!user) return null;

  return children;
}
