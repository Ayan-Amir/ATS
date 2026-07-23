'use client';

import { createContext, useCallback, useContext, useState } from 'react';

import { useCandidateAuthMutations } from '#/data/auth/mutations/useCandidateAuthMutations';
import { useMeQuery } from '#/data/auth/queries/useMeQuery';
import type { AuthContextType, AuthProviderProps } from '#/types/auth/authContext.types';
import type { CandidateUser } from '#/types/auth/candidateUser.types';

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: AuthProviderProps) {
  const [sessionActive, setSessionActive] = useState(false);
  const { data, isPending, isFetching, refetch, isError } = useMeQuery(sessionActive);
  const { logout: logoutMutation } = useCandidateAuthMutations();

  const user: CandidateUser | null = sessionActive && !isError ? (data ?? null) : null;
  const isBootstrapping = sessionActive && (isPending || (isFetching && data === undefined && !isError));

  const ensureSession = useCallback(() => {
    setSessionActive(true);
  }, []);

  const refetchUser = useCallback(async () => {
    setSessionActive(true);
    await refetch();
  }, [refetch]);

  const logout = useCallback(async () => {
    try {
      await logoutMutation.mutateAsync();
    } catch {
      // ponytail: 401 when cookies already cleared — still reset client session below.
    } finally {
      setSessionActive(false);
    }
  }, [logoutMutation]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isBootstrapping,
        ensureSession,
        refetchUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
