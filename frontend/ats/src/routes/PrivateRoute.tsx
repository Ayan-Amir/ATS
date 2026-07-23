import { useEffect } from 'react';

import { Navigate } from 'react-router-dom';

import { ROUTES } from '#/constants';
import { useAuth } from '#/context';
import { RouteLoadingSpinner } from '#/routes/RouteLoadingSpinner';
import type { PrivateRouteProps } from '#/types/routes.types';

export function PrivateRoute({ children }: PrivateRouteProps) {
  const { user, sessionSettled, ensureSession } = useAuth();

  useEffect(() => {
    ensureSession();
  }, [ensureSession]);

  if (!sessionSettled) {
    return <RouteLoadingSpinner />;
  }

  if (user) return children;

  return <Navigate to={ROUTES.AUTH} replace />;
}
