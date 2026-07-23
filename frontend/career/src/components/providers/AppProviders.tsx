'use client';

import type { JSX } from 'react';
import { useState } from 'react';

import env from '#env';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { ErrorBoundary } from 'react-error-boundary';
import { ToastContainer } from 'react-toastify';

import ErrorFallback from '#/components/errorFallback/ErrorFallback';
import { TOAST } from '#/constants';
import { AuthProvider } from '#/context';
import type { AppProvidersProps } from '#/types/providers/appProviders.types';

export function AppProviders({ children }: AppProvidersProps): JSX.Element {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: false,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <ErrorBoundary FallbackComponent={ErrorFallback} onReset={() => window.location.reload()}>
      <QueryClientProvider client={queryClient}>
        <GoogleOAuthProvider clientId={env.NEXT_PUBLIC_GOOGLE_CANDIDATE_CLIENT_ID}>
          <AuthProvider>
            {children}
            <ToastContainer position='top-right' autoClose={TOAST.AUTO_CLOSE_MS} closeOnClick pauseOnHover />
            <ReactQueryDevtools />
          </AuthProvider>
        </GoogleOAuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
