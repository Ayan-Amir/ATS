import { withSentryConfig } from '@sentry/nextjs';
import type { NextConfig } from 'next';
import path from 'node:path';

const nextConfig: NextConfig = {
  output: 'export',
  basePath: '/career',
  // Static export: without this, /login/ is a directory with no index.html → nginx 403 on direct URL.
  trailingSlash: true,
  turbopack: {
    root: path.join(__dirname, '../..'),
  },
};

export default withSentryConfig(nextConfig, {
  org: 'sentry-boilerplate',
  project: 'career-frontend',
  silent: !process.env.CI,
  widenClientFileUpload: true,
});
