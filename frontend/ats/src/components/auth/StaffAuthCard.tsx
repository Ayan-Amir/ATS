import { CogentWordmark } from '#/components/auth/staff-login/CogentWordmark';
import { StaffLoginEyebrow } from '#/components/auth/staff-login/StaffLoginEyebrow';
import type { StaffAuthCardProps } from '#/types/auth/staffAuthCard.types';

export function StaffAuthCard({ title, description, children, footer }: StaffAuthCardProps) {
  return (
    <div className='w-full max-w-96 rounded-card border border-line bg-cats-white p-6 shadow-sh-1'>
      <div className='mb-6 space-y-4 text-center'>
        <div className='flex flex-col items-center gap-2'>
          <CogentWordmark />
          <StaffLoginEyebrow>Staff Portal</StaffLoginEyebrow>
        </div>
        <div className='space-y-2'>
          <h1 className='text-[length:var(--fs-h1)] font-semibold leading-[var(--lh-h1)] tracking-[var(--ls-h1)] text-ink'>
            {title}
          </h1>
          {description ? <p className='text-sm text-ink-3'>{description}</p> : null}
        </div>
      </div>
      <div className='space-y-4'>{children}</div>
      {footer ? <div className='mt-6 flex flex-col gap-2'>{footer}</div> : null}
    </div>
  );
}
