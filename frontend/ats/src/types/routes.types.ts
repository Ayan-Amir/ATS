import type { ComponentType, ReactNode } from 'react';

export interface PrivateRouteProps {
  children: ReactNode;
}

export interface PublicRouteProps extends PrivateRouteProps {
  /** When true (default), signed-in users are sent to home. Set false for pages like forbidden/unauthorized. */
  redirectWhenAuthenticated?: boolean;
}

/** Renders a different page component per staff role; `fallback` covers every unmapped role. */
export interface RoleSwitchProps {
  /** Map of `StaffUser.role` key → page component. */
  byRole: Record<string, ComponentType>;
  fallback: ComponentType;
}

/** Redirects home unless the signed-in user's role is in `allow`. */
export interface RoleRouteProps extends PrivateRouteProps {
  allow: string[];
}
