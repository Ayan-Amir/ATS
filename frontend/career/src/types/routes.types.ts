import type { ReactNode } from 'react';

export interface PrivateRouteProps {
  children: ReactNode;
}

export interface PublicRouteProps extends PrivateRouteProps {
  redirectWhenAuthenticated?: boolean;
}
