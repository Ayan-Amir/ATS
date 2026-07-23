import type { JSX } from 'react';
import { useMemo } from 'react';

import { GoogleOAuthProvider } from '@react-oauth/google';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { ErrorBoundary } from 'react-error-boundary';
import { RouterProvider } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { TOAST } from '#/constants';
import { AuthProvider } from '#/context';
import { router } from '#/routes';
import env from '#env';
import ErrorFallback from './components/errorFallback/ErrorFallback';

function AppContent(): JSX.Element {
  return (
    <>
      <RouterProvider router={router} />
      <ToastContainer position='top-right' autoClose={TOAST.AUTO_CLOSE_MS} closeOnClick pauseOnHover />
      <ReactQueryDevtools />
    </>
  );
}

function App(): JSX.Element {
  const handleErrorBoundaryReset = () => window.location.reload();

  const queryClient = useMemo(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: false,
            refetchOnWindowFocus: false,
          },
        },
      }),
    []
  );

  return (
    <ErrorBoundary FallbackComponent={ErrorFallback} onReset={handleErrorBoundaryReset}>
      <QueryClientProvider client={queryClient}>
        <GoogleOAuthProvider clientId={env.VITE_GOOGLE_STAFF_CLIENT_ID}>
          <AuthProvider>
            <AppContent />
          </AuthProvider>
        </GoogleOAuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
