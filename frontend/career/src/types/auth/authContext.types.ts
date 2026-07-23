import type { ReactNode } from 'react';

import type { CandidateUser } from '#/types/auth/candidateUser.types';

export interface AuthContextType {
  user: CandidateUser | null;
  isBootstrapping: boolean;
  ensureSession: () => void;
  refetchUser: () => Promise<void>;
  logout: () => Promise<void>;
}

export interface AuthProviderProps {
  children: ReactNode;
}
