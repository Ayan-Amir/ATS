import { Lock } from 'lucide-react';

import { StaffLoginEyebrow } from '#/components/auth/staff-login/StaffLoginEyebrow';
import { StaffGoogleSignInButton } from '#/components/auth/StaffGoogleSignInButton';

export function StaffLoginSignInPanel() {
  return (
    <section className='flex items-center justify-center bg-cats-white px-6 py-10 max-[860px]:px-[22px] max-[860px]:pb-12'>
      <div className='w-full max-w-96'>
        <StaffLoginEyebrow>Staff Portal</StaffLoginEyebrow>
        <h1 className='mt-2 mb-2 text-[length:var(--fs-h1)] font-semibold leading-[var(--lh-h1)] tracking-[var(--ls-h1)] text-ink'>
          Sign in to CATS.
        </h1>
        <p className='mb-[22px] text-sm text-ink-3'>
          Use your invited Google account. Sessions are scoped to your role.
        </p>

        <StaffGoogleSignInButton />

        <div className='mt-4 flex gap-3 rounded-card border border-line bg-surface px-3.5 py-3'>
          <Lock className='mt-0.5 size-[18px] shrink-0 stroke-[1.5] text-ink-3' aria-hidden />
          <p className='m-0 text-[length:var(--fs-small)] leading-normal text-ink-2'>
            <strong className='font-medium text-ink'>Invitation required.</strong> The staff portal is private. Only
            invited, role-assigned Google accounts can sign in.
          </p>
        </div>

        <hr className='my-6 h-px border-0 bg-line' />

        <p className='m-0 text-xs leading-snug text-ink-4'>
          By continuing you agree to the{' '}
          <a
            className='rounded-sm text-ink-3 underline focus-visible:outline-none focus-visible:shadow-[0_0_0_var(--ring-w)_var(--red-ring)]'
            href='#aup'
            target='_blank'
          >
            Acceptable Use
          </a>{' '}
          and{' '}
          <a
            className='rounded-sm text-ink-3 underline focus-visible:outline-none focus-visible:shadow-[0_0_0_var(--ring-w)_var(--red-ring)]'
            href='#privacy'
          >
            Privacy Policy
          </a>
          . Authentication is handled by Google OAuth 2.0.
        </p>
      </div>
    </section>
  );
}
