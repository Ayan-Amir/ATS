import * as Sentry from '@sentry/nextjs';

const sentryEnabled = process.env.NEXT_PUBLIC_SENTRY === '1' && Boolean(process.env.NEXT_PUBLIC_SENTRY_DSN);

if (sentryEnabled) {
  Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    tracesSampleRate: Number(process.env.NEXT_PUBLIC_SENTRY_SAMPLE_RATE ?? 0.1),
  });
}
