'use client';

import { PublicRoute } from '#/routes';
import UnauthorizedPage from '#/views/Unauthorized';

export default function UnAuthorizedPage() {
  return (
    <PublicRoute redirectWhenAuthenticated={false}>
      <UnauthorizedPage />
    </PublicRoute>
  );
}
