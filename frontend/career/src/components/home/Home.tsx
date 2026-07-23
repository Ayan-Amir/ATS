'use client';

import type { JSX } from 'react';

import { Button } from '#/components/ui/Button';
import { useHome } from '#/hooks/home/useHome';

export default function Home(): JSX.Element {
  const {
    user,
    isBootstrapping,
    getStartedLabel,
    signOutLabel,
    signedInAsLabel,
    handleGetStartedClick,
    handleSignOutClick,
  } = useHome();

  return (
    <div className='flex min-h-[50vh] flex-col items-center justify-center gap-4 p-6'>
      <h1 className='text-2xl font-bold text-primary'>Career Frontend</h1>
      <p className='text-muted-foreground'>Next.js app scaffold aligned with the Vite `frontend/ats/` layout.</p>
      {!isBootstrapping && user && (
        <p className='text-sm text-muted-foreground'>
          {signedInAsLabel} {user.email}
        </p>
      )}
      {!isBootstrapping && !user && (
        <Button type='button' onClick={handleGetStartedClick}>
          {getStartedLabel}
        </Button>
      )}
      {!isBootstrapping && user && (
        <Button type='button' variant='outline' onClick={handleSignOutClick}>
          {signOutLabel}
        </Button>
      )}
    </div>
  );
}
