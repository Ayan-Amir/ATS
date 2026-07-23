'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { ROUTES } from '#/constants';
import { useAuth } from '#/context';
import { RouteLoadingSpinner } from '#/routes/RouteLoadingSpinner';
import type { PublicRouteProps } from '#/types/routes.types';

export function PublicRoute({ children, redirectWhenAuthenticated = true }: PublicRouteProps) {
  const { user, isBootstrapping, ensureSession } = useAuth();
  const router = useRouter();

  useEffect(() => {
    ensureSession();
  }, [ensureSession]);

  useEffect(() => {
    if (!isBootstrapping && redirectWhenAuthenticated && user) {
      router.replace(ROUTES.CAREER);
    }
  }, [isBootstrapping, redirectWhenAuthenticated, user, router]);

  if (isBootstrapping) return <RouteLoadingSpinner />;

  if (redirectWhenAuthenticated && user) return null;

  return children;
}
