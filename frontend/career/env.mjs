import { z } from 'zod';

const envSchema = z.object({
  NEXT_PUBLIC_BACKEND_BASE_URL: z.string().url(),
  NEXT_PUBLIC_GOOGLE_CANDIDATE_CLIENT_ID: z.string().min(1),
  NEXT_PUBLIC_ENV: z.enum(['development', 'staging', 'production']),
  NEXT_PUBLIC_SENTRY: z.string().min(1),
  NEXT_PUBLIC_SENTRY_DSN: z.preprocess(
    val => (val === '' || val === undefined ? undefined : val),
    z.string().url().optional()
  ),
  NEXT_PUBLIC_SENTRY_SAMPLE_RATE: z.preprocess(val => Number(val), z.number().min(0).max(1)).optional(),
  NEXT_PUBLIC_SENTRY_REPLAYS_SESSION_SAMPLE_RATE: z.preprocess(val => Number(val), z.number().min(0).max(1)).optional(),
  NEXT_PUBLIC_REPLAYS_ON_ERROR_SAMPLE_RATE: z.preprocess(val => Number(val), z.number().min(0).max(1)).optional(),
  NEXT_PUBLIC_ENCRYPTED_KEY: z.string().min(1),
});

const raw = {
  NEXT_PUBLIC_BACKEND_BASE_URL: process.env.NEXT_PUBLIC_BACKEND_BASE_URL,
  NEXT_PUBLIC_GOOGLE_CANDIDATE_CLIENT_ID: process.env.NEXT_PUBLIC_GOOGLE_CANDIDATE_CLIENT_ID,
  NEXT_PUBLIC_ENV: process.env.NEXT_PUBLIC_ENV,
  NEXT_PUBLIC_SENTRY: process.env.NEXT_PUBLIC_SENTRY,
  NEXT_PUBLIC_SENTRY_DSN: process.env.NEXT_PUBLIC_SENTRY_DSN,
  NEXT_PUBLIC_SENTRY_SAMPLE_RATE: process.env.NEXT_PUBLIC_SENTRY_SAMPLE_RATE,
  NEXT_PUBLIC_SENTRY_REPLAYS_SESSION_SAMPLE_RATE: process.env.NEXT_PUBLIC_SENTRY_REPLAYS_SESSION_SAMPLE_RATE,
  NEXT_PUBLIC_REPLAYS_ON_ERROR_SAMPLE_RATE: process.env.NEXT_PUBLIC_REPLAYS_ON_ERROR_SAMPLE_RATE,
  NEXT_PUBLIC_ENCRYPTED_KEY: process.env.NEXT_PUBLIC_ENCRYPTED_KEY,
};

let env;

try {
  env = envSchema.parse(raw);
} catch (error) {
  if (error instanceof z.ZodError) {
    const missingKeys = error.issues
      .filter(e => e.code === 'invalid_type' && e.received === 'undefined')
      .map(e => e.path.join('.'));
    const otherErrors = error.issues
      .filter(e => !(e.code === 'invalid_type' && e.received === 'undefined'))
      .map(e => `${e.path.join('.')}: ${e.message}`);

    let message = '';

    if (missingKeys.length) {
      message += `Missing required environment variables: ${missingKeys.join(', ')}.\n`;
    }

    if (otherErrors.length) {
      message += `Other environment variable errors:\n - ${otherErrors.join('\n - ')}`;
    }

    throw new Error(
      `Environment validation failed:\n${message}\nPlease check your .env file and add the missing or correct the invalid keys.`
    );
  }

  throw error;
}

export default env;
