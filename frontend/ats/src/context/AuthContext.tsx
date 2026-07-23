import { createContext, useCallback, useContext, useState } from 'react';

import { useStaffAuthMutations } from '#/data/auth/mutations/useStaffAuthMutations';
import { useMeQuery } from '#/data/auth/queries/useMeQuery';
import type { AuthContextType, AuthProviderProps } from '#/types/auth/authContext.types';
import type { StaffUser } from '#/types/auth/staffUser.types';

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: AuthProviderProps) {
  const [sessionActive, setSessionActive] = useState(false);
  const { data, isPending, isFetching, refetch, isError } = useMeQuery(sessionActive);
  const { logout: logoutMutation } = useStaffAuthMutations();

  const user: StaffUser | null = sessionActive && !isError ? (data ?? null) : null;
  const isBootstrapping = sessionActive && (isPending || (isFetching && data === undefined && !isError));
  // Derived synchronously from query state: false until the session is activated AND the initial
  // /me probe has settled (success or error). Avoids gating routes on a stale, eagerly-set flag.
  const sessionSettled = sessionActive && !isBootstrapping;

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
    } finally {
      setSessionActive(false);
    }
  }, [logoutMutation]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isBootstrapping,
        sessionSettled,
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
