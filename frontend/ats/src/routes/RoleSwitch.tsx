import type { JSX } from 'react';

import { useAuth } from '#/context';
import type { RoleSwitchProps } from '#/types/routes.types';

export function RoleSwitch({ byRole, fallback: Fallback }: RoleSwitchProps): JSX.Element {
  const { user } = useAuth();
  const Component = (user?.role && byRole[user.role]) || Fallback;
  return <Component />;
}
