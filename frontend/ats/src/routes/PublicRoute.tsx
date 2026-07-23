import { useEffect } from 'react';

import { Navigate } from 'react-router-dom';

import { ROUTES } from '#/constants';
import { useAuth } from '#/context';
import { RouteLoadingSpinner } from '#/routes/RouteLoadingSpinner';
import type { PublicRouteProps } from '#/types/routes.types';

/**
 * Public (unauthenticated) pages: login, activate, etc. Probes session via `ensureSession()`
 * and optionally redirects signed-in users to home (`redirectWhenAuthenticated`, default true).
 */
export function PublicRoute({ children, redirectWhenAuthenticated = true }: PublicRouteProps) {
  const { user, isBootstrapping, ensureSession } = useAuth();

  useEffect(() => {
    ensureSession();
  }, [ensureSession]);

  if (isBootstrapping) {
    return <RouteLoadingSpinner />;
  }

  if (redirectWhenAuthenticated && user) return <Navigate to={ROUTES.HOME} replace />;

  return children;
}
