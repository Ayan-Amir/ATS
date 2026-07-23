import * as Sentry from '@sentry/nextjs';

const sentryEnabled = process.env.NEXT_PUBLIC_SENTRY === '1' && Boolean(process.env.NEXT_PUBLIC_SENTRY_DSN);

if (sentryEnabled) {
  Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    tracesSampleRate: Number(process.env.NEXT_PUBLIC_SENTRY_SAMPLE_RATE ?? 0.1),
    replaysSessionSampleRate: Number(process.env.NEXT_PUBLIC_SENTRY_REPLAYS_SESSION_SAMPLE_RATE ?? 0.1),
    replaysOnErrorSampleRate: Number(process.env.NEXT_PUBLIC_REPLAYS_ON_ERROR_SAMPLE_RATE ?? 1),
  });
}
