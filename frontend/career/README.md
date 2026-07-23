# Career Frontend (Next.js)

Next.js **16.2.9** app with the same folder conventions as [`frontend/ats/`](../ats/) (Vite + React Router).

## Stack

- Next.js App Router (`src/app/`)
- React 19, TypeScript, Tailwind CSS 4
- TanStack Query, Axios, Zod env validation (`env.mjs`)
- Sentry (`@sentry/nextjs`), Husky + lint-staged, ESLint + Prettier

## Layout vs `frontend/ats/`

| `frontend/ats/` (Vite)        | `frontend/career/` (Next.js)                                              |
| ----------------------------- | ------------------------------------------------------------------------- |
| `src/main.tsx`, `src/App.tsx` | `src/app/layout.tsx` + `src/components/providers/AppProviders.tsx`        |
| `src/pages/*` route screens   | `src/views/*` + thin `src/app/**/page.tsx`                                |
| `src/routes/*` (React Router) | `src/routes/*` (e.g. `PrivateRoute` for client guards) + App Router files |
| `VITE_*` env vars             | `NEXT_PUBLIC_*` env vars                                                  |

`basePath` is `/app` (same idea as Vite `base: '/app'`).

## Auth routing (App Router)

Guards live in `src/routes/` and are **composed in** `src/app/**/page.tsx` (Next has no central router file like staff
`createBrowserRouter.tsx`).

| Route                                         | Guard                                                  | Notes                                                                                                                                             |
| --------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/` (`app/page.tsx`)                          | **None** — public landing                              | Session is probed in `useHome` for Get started / Sign out only. **Differs from staff** `frontend/ats/`, where `ROUTES.HOME` is behind `PrivateRoute`. |
| `/auth`                                       | `PublicRoute` (default redirect if signed in)          | `app/auth/page.tsx`                                                                                                                               |
| `/un-authorized`                              | `PublicRoute` with `redirectWhenAuthenticated={false}` | `app/un-authorized/page.tsx`                                                                                                                      |
| Future protected pages (apply, profile, etc.) | `PrivateRoute`                                         | Wrap the page content in a client `page.tsx` (same pattern as `/auth`).                                                                           |

Example protected page:

```tsx
'use client';

import { PrivateRoute } from '#/routes';
import SomeView from '#/views/SomeView';

export default function SomePage() {
  return (
    <PrivateRoute>
      <SomeView />
    </PrivateRoute>
  );
}
```

## Setup

```bash
cd frontend/career
cp .env.example .env   # if .env is missing
yarn install
yarn dev
```

Open [http://localhost:3001/app](http://localhost:3001/app).

Set `NEXT_BACKEND_BASE_URL` and `NEXT_GOOGLE_CANDIDATE_CLIENT_ID` in `.env` (see `.env.example`). For local cookies,
include `http://localhost:3001` in Django `DJANGO_CSRF_TRUSTED_ORIGINS`.

## Scripts

- `yarn dev` — dev server on port 3000
- `yarn build` — production build
- `yarn start` — serve production build
- `yarn lint` — ESLint
