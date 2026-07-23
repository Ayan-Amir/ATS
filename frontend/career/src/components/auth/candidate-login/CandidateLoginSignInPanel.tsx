import Link from 'next/link';

import { CandidateGoogleSignInButton } from '#/components/auth/CandidateGoogleSignInButton';
import { ROUTES } from '#/constants';

export function CandidateLoginSignInPanel() {
  return (
    <section className='flex items-center justify-center bg-cats-white px-6 py-12'>
      <div className='w-full max-w-96'>
        <span className='eyebrow'>Candidate Portal</span>
        <h1 className='h1 my-2'>Sign in to your portal.</h1>
        <p className='mb-6 text-sm text-ink-3'>
          Continue with Google to check your applications, respond to actions, and view offers.
        </p>

        <CandidateGoogleSignInButton />

        <p className='mt-5 text-sm text-ink-3'>
          Looking for open roles?{' '}
          <Link
            className='text-red no-underline font-medium rounded hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-ring'
            href={ROUTES.CAREER}
          >
            Browse careers
          </Link>
        </p>

        <hr className='h-px bg-line my-6 border-0' />

        <p className='m-0 text-xs leading-normal text-ink-4'>
          By continuing you agree to the{' '}
          <a
            href='#terms'
            className='text-ink-3 underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-ring rounded-sm'
          >
            Candidate Terms
          </a>{' '}
          and{' '}
          <a
            href='#privacy'
            className='text-ink-3 underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-ring rounded-sm'
          >
            Privacy Policy
          </a>
          . Authentication is handled by Google OAuth 2.0.
        </p>
      </div>
    </section>
  );
}
