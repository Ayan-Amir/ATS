import type { JSX } from 'react';

import { Navigate } from 'react-router-dom';

import { ROUTES } from '#/constants';
import { useAuth } from '#/context';
import type { RoleRouteProps } from '#/types/routes.types';

export function RoleRoute({ allow, children }: RoleRouteProps): JSX.Element {
  const { user } = useAuth();

  if (user?.role && allow.includes(user.role)) return <>{children}</>;

  if (user && !user.role) return <Navigate to={ROUTES.UN_AUTHORIZED} replace />;

  return <Navigate to={ROUTES.HOME} replace />;
}
