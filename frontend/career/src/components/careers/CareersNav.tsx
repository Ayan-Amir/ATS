'use client';

import Link from 'next/link';

import { CogentCareersWordmark } from '#/components/auth/candidate-login/CogentCareersWordmark';
import { Button } from '#/components/ui/Button';
import { MESSAGES } from '#/constants';
import { useAuth } from '#/context';
import type { CareersNavProps } from '#/types/careers/careersNav.types';

export function CareersNav({ signInHref, showSignIn, showSignOut }: CareersNavProps) {
  const { logout } = useAuth();

  const handleSignOutClick = () => void logout();

  return (
    <header className='sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-line bg-[color-mix(in_srgb,var(--white)_88%,transparent)] px-6 backdrop-blur-md backdrop-saturate-[1.2]'>
      <CogentCareersWordmark />
      {showSignIn ? (
        <Link href={signInHref} className='btn btn-sm btn-primary ml-2'>
          {MESSAGES.AUTH.SIGN_IN_LABEL}
        </Link>
      ) : showSignOut ? (
        <Button type='button' variant='outline' size='sm' className='ml-2' onClick={handleSignOutClick}>
          {MESSAGES.AUTH.SIGN_OUT_LABEL}
        </Button>
      ) : null}
    </header>
  );
}
