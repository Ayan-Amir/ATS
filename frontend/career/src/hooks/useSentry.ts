'use client';

import { useEffect } from 'react';

import * as Sentry from '@sentry/nextjs';

import env from '#env';

const useSentry = (): void => {
  useEffect(() => {
    const enableSentry = env.NEXT_PUBLIC_SENTRY === '1' && Boolean(env.NEXT_PUBLIC_SENTRY_DSN);

    if (!enableSentry) return;

    Sentry.init({
      dsn: env.NEXT_PUBLIC_SENTRY_DSN,
      tracesSampleRate: Number(env.NEXT_PUBLIC_SENTRY_SAMPLE_RATE ?? 0.1),
      replaysSessionSampleRate: Number(env.NEXT_PUBLIC_SENTRY_REPLAYS_SESSION_SAMPLE_RATE ?? 0.1),
      replaysOnErrorSampleRate: Number(env.NEXT_PUBLIC_REPLAYS_ON_ERROR_SAMPLE_RATE ?? 1),
    });
  }, []);
};

export default useSentry;
