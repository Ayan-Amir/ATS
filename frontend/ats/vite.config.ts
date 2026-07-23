import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import { sentryVitePlugin } from '@sentry/vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

const repoRoot = path.resolve(__dirname, '../..');
const designSystemDir = path.join(path.resolve(__dirname, '..'), 'design-system');

export default defineConfig({
  base: '/app',
  plugins: [
    react(),
    tailwindcss(),
    sentryVitePlugin({
      org: 'sentry-boilerplate',
      project: 'javascript-react',
      sourcemaps: {
        assets: './dist/**',
        filesToDeleteAfterUpload: ['./dist/**/*.js.map'],
      },
    }),
  ],
  resolve: {
    alias: {
      '#': path.resolve(__dirname, './src'),
      '#env': path.resolve(__dirname, './env.mjs'),
      '@design-system': designSystemDir,
    },
  },
  server: {
    host: true,
    port: 3000,
    fs: {
      allow: [repoRoot],
    },
  },
  build: {
    sourcemap: true,
  },
});
