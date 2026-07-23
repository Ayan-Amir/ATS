import type { ReactNode } from 'react';

import type { StaffUser } from '#/types/auth/staffUser.types';

export interface AuthContextType {
  user: StaffUser | null;
  /** True while `/me` is in loading state after ensureSession(). */
  isBootstrapping: boolean;
  /** True once the session is active AND the initial `/me` probe has settled (success or error). */
  sessionSettled: boolean;
  ensureSession: () => void;
  refetchUser: () => Promise<void>;
  logout: () => Promise<void>;
}

export interface AuthProviderProps {
  children: ReactNode;
}
