declare module '#env' {
  type EnvValue = string | number | boolean | null | undefined;

  interface EnvShape {
    NEXT_PUBLIC_BACKEND_BASE_URL: string;
    NEXT_PUBLIC_GOOGLE_CANDIDATE_CLIENT_ID: string;
    NEXT_PUBLIC_ENV: 'development' | 'staging' | 'production';
    NEXT_PUBLIC_SENTRY?: string;
    NEXT_PUBLIC_SENTRY_DSN?: string;
    NEXT_PUBLIC_SENTRY_SAMPLE_RATE?: string | number;
    NEXT_PUBLIC_SENTRY_REPLAYS_SESSION_SAMPLE_RATE?: string | number;
    NEXT_PUBLIC_REPLAYS_ON_ERROR_SAMPLE_RATE?: string | number;
    NEXT_PUBLIC_ENCRYPTED_KEY: string;
    [key: string]: EnvValue;
  }

  const value: EnvShape;
  export default value;
}
