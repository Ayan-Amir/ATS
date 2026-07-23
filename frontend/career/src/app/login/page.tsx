'use client';

import CandidateLoginPage from '#/views/CandidateLogin';
import { PublicRoute } from '#/routes';

export default function AuthPage() {
  return (
    <PublicRoute>
      <CandidateLoginPage />
    </PublicRoute>
  );
}
