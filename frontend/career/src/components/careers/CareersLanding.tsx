'use client';

import { useEffect } from 'react';

import { CareersHero } from '#/components/careers/CareersHero';
import { CareersNav } from '#/components/careers/CareersNav';
import { CareersOpenRoles } from '#/components/careers/CareersOpenRoles';
import { ROUTES } from '#/constants';
import { useAuth } from '#/context';

export function CareersLanding() {
  const { user, isBootstrapping, ensureSession } = useAuth();

  useEffect(() => {
    ensureSession();
  }, [ensureSession]);

  return (
    <div className='min-h-screen bg-surface'>
      <CareersNav
        signInHref={ROUTES.AUTH}
        showSignIn={!isBootstrapping && !user}
        showSignOut={!isBootstrapping && !!user}
      />
      <main className='mx-auto max-w-[1040px]'>
        <CareersHero />
        <CareersOpenRoles />
      </main>
    </div>
  );
}
