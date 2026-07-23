import { CircleAlert, CircleCheck, Loader2 } from 'lucide-react';

import { StaffLoginEyebrow } from '#/components/auth/staff-login/StaffLoginEyebrow';
import { Button } from '#/components/ui/Button';
import { MESSAGES } from '#/constants';
import { useAcceptStaffInvitation } from '#/hooks/auth/useAcceptStaffInvitation';

export function AcceptInvitationPanel() {
  const { status, message, handleContinueToLogin } = useAcceptStaffInvitation();

  const isPending = status === 'pending';
  const isSuccess = status === 'success';

  return (
    <section className='flex items-center justify-center bg-cats-white px-6 py-10 max-[860px]:px-[22px] max-[860px]:pb-12'>
      <div className='w-full max-w-96'>
        <StaffLoginEyebrow>Staff Portal</StaffLoginEyebrow>
        <h1 className='mt-2 mb-2 text-[length:var(--fs-h1)] font-semibold leading-[var(--lh-h1)] tracking-[var(--ls-h1)] text-ink'>
          Activate your account.
        </h1>

        <div className='mt-4 mb-[22px] flex gap-3 rounded-card border border-line bg-surface px-3.5 py-3'>
          {isPending ? (
            <Loader2 className='mt-0.5 size-[18px] shrink-0 animate-spin stroke-[1.5] text-ink-3' aria-hidden />
          ) : isSuccess ? (
            <CircleCheck className='mt-0.5 size-[18px] shrink-0 stroke-[1.5] text-red' aria-hidden />
          ) : (
            <CircleAlert className='mt-0.5 size-[18px] shrink-0 stroke-[1.5] text-red' aria-hidden />
          )}
          <p className='m-0 text-[length:var(--fs-small)] leading-normal text-ink-2' role='status' aria-live='polite'>
            {message}
          </p>
        </div>

        {!isPending ? (
          <Button
            type='button'
            variant='outline'
            className='h-[46px] w-full rounded-btn border-line bg-cats-white px-4 font-sans text-sm font-medium text-ink shadow-none hover:border-ink-4 hover:bg-surface hover:text-ink active:bg-surface-2 focus-visible:ring-0 focus-visible:shadow-[0_0_0_var(--ring-w)_var(--red-ring)]'
            onClick={handleContinueToLogin}
          >
            {MESSAGES.AUTH.INVITE_ACCEPT_CTA}
          </Button>
        ) : null}
      </div>
    </section>
  );
}
