import type { JSX } from 'react';
import React, { lazy, Suspense } from 'react';

import { createBrowserRouter, createRoutesFromElements, Navigate, Route } from 'react-router-dom';

import { AppLayout } from '#/components/layout/AppLayout';
import { ROUTES, STAFF_ROLE } from '#/constants';
import { PrivateRoute } from '#/routes/PrivateRoute';
import { PublicRoute } from '#/routes/PublicRoute';
import { RoleRoute } from '#/routes/RoleRoute';
import { RoleSwitch } from '#/routes/RoleSwitch';
import { RouteLoadingSpinner } from '#/routes/RouteLoadingSpinner';
import type { PublicRouteProps } from '#/types/routes.types';

const HMOverview = lazy(() => import('#/pages/hm/HMOverview'));
const HMRequests = lazy(() => import('#/pages/hm/HMRequests'));
const JobCreate = lazy(() => import('#/pages/hm/JobCreate'));
const JobDetail = lazy(() => import('#/pages/hm/JobDetail'));
const TAOverview = lazy(() => import('#/pages/ta/TAOverview'));
const TAQueue = lazy(() => import('#/pages/ta/TAQueue'));
const TAJobDetail = lazy(() => import('#/pages/ta/TAJobDetail'));
const PipelinesList = lazy(() => import('#/pages/ta/PipelinesList'));
const PipelineBoard = lazy(() => import('#/pages/ta/PipelineBoard'));
const RecruiterPerformance = lazy(() => import('#/pages/ta/RecruiterPerformance'));
const QuestionBank = lazy(() => import('#/pages/ta/QuestionBank'));
const Unauthorized = lazy(() => import('#/pages/Unauthorized'));
const StaffLogin = lazy(() => import('#/pages/auth/StaffLogin'));
const AcceptInvitation = lazy(() => import('#/pages/auth/AcceptInvitation'));

const LoadingFallback = (): JSX.Element => <RouteLoadingSpinner />;

export const createPrivateRoute = (Component: React.ComponentType): JSX.Element => (
  <PrivateRoute>
    <Suspense fallback={<LoadingFallback />}>
      <Component />
    </Suspense>
  </PrivateRoute>
);

export const createPublicRoute = (
  Component: React.ComponentType,
  options?: Pick<PublicRouteProps, 'redirectWhenAuthenticated'>
): JSX.Element => (
  <PublicRoute redirectWhenAuthenticated={options?.redirectWhenAuthenticated}>
    <Suspense fallback={<LoadingFallback />}>
      <Component />
    </Suspense>
  </PublicRoute>
);

export const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      {/* Public routes */}
      <Route path={ROUTES.AUTH} element={createPublicRoute(StaffLogin)} />
      <Route
        path={ROUTES.ACTIVATE}
        element={createPublicRoute(AcceptInvitation, { redirectWhenAuthenticated: false })}
      />
      <Route
        path={ROUTES.UN_AUTHORIZED}
        element={createPublicRoute(Unauthorized, { redirectWhenAuthenticated: false })}
      />

      {/* Private routes — wrapped in AppLayout */}
      <Route element={createPrivateRoute(AppLayout)}>
        <Route
          path={ROUTES.HOME}
          element={
            <Suspense fallback={<LoadingFallback />}>
              <RoleSwitch byRole={{ [STAFF_ROLE.TA_MANAGER]: TAOverview }} fallback={HMOverview} />
            </Suspense>
          }
        />
        <Route
          path={ROUTES.HM_REQUESTS}
          element={
            <Suspense fallback={<LoadingFallback />}>
              <RoleSwitch byRole={{ [STAFF_ROLE.TA_MANAGER]: TAQueue }} fallback={HMRequests} />
            </Suspense>
          }
        />
        <Route
          path={ROUTES.JOB_CREATE}
          element={
            <Suspense fallback={<LoadingFallback />}>
              <RoleRoute allow={[STAFF_ROLE.HIRING_MANAGER, STAFF_ROLE.TA_MANAGER]}>
                <JobCreate />
              </RoleRoute>
            </Suspense>
          }
        />
        <Route
          path={ROUTES.JOB_DETAIL}
          element={
            <Suspense fallback={<LoadingFallback />}>
              <RoleSwitch byRole={{ [STAFF_ROLE.TA_MANAGER]: TAJobDetail }} fallback={JobDetail} />
            </Suspense>
          }
        />
        <Route
          path={ROUTES.PIPELINES}
          element={
            <Suspense fallback={<LoadingFallback />}>
              <RoleRoute allow={[STAFF_ROLE.TA_MANAGER]}>
                <PipelinesList />
              </RoleRoute>
            </Suspense>
          }
        />
        <Route
          path={ROUTES.PIPELINE_BOARD}
          element={
            <Suspense fallback={<LoadingFallback />}>
              <RoleRoute allow={[STAFF_ROLE.TA_MANAGER]}>
                <PipelineBoard />
              </RoleRoute>
            </Suspense>
          }
        />
        <Route
          path={ROUTES.RECRUITER_PERFORMANCE}
          element={
            <Suspense fallback={<LoadingFallback />}>
              <RoleRoute allow={[STAFF_ROLE.TA_MANAGER]}>
                <RecruiterPerformance />
              </RoleRoute>
            </Suspense>
          }
        />
        <Route
          path={ROUTES.QUESTION_BANK}
          element={
            <Suspense fallback={<LoadingFallback />}>
              <RoleRoute allow={[STAFF_ROLE.TA_MANAGER]}>
                <QuestionBank />
              </RoleRoute>
            </Suspense>
          }
        />
      </Route>
      <Route path='*' element={<Navigate to={ROUTES.AUTH} replace />} />
    </>
  ),
  { basename: '/app' }
);
