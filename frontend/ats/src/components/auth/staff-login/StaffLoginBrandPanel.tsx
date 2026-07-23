import { Fragment } from 'react';

import { CogentWordmark } from '#/components/auth/staff-login/CogentWordmark';
import { StaffLoginEyebrow } from '#/components/auth/staff-login/StaffLoginEyebrow';
import { StaffLoginProductPreview } from '#/components/auth/staff-login/StaffLoginProductPreview';
import { STAFF_LOGIN_BRAND_STATS } from '#/constants';

export function StaffLoginBrandPanel() {
  return (
    <section
      className='relative flex flex-col gap-[26px] overflow-hidden px-12 py-11 max-[860px]:px-[22px] max-[860px]:py-[34px] bg-[color-mix(in_srgb,var(--red)_4.5%,var(--white))]'
      aria-label='About CATS'
    >
      <div
        className='pointer-events-none absolute -bottom-[200px] -right-[170px] size-[480px] rounded-full bg-[radial-gradient(circle_at_center,color-mix(in_srgb,var(--red)_8%,var(--white))_0%,transparent_70%)] max-[860px]:-bottom-[150px] max-[860px]:-right-[120px] max-[860px]:size-80'
        aria-hidden
      />

      <CogentWordmark />

      <div className='relative z-[1] flex min-h-0 flex-1 flex-col justify-center gap-[26px]'>
        <div className='mx-auto max-w-[560px] self-center text-center'>
          <StaffLoginEyebrow>Applicant Tracking System</StaffLoginEyebrow>
          <p className='my-2.5 text-[clamp(26px,2.7vw,33px)] font-semibold leading-[1.1] tracking-[-0.025em] text-ink min-[1060px]:whitespace-nowrap'>
            Hiring, without the <span className='text-red'>handoffs.</span>
          </p>
          <p className='mx-auto max-w-[42ch] text-sm leading-relaxed text-ink-2'>
            One source of truth from job request to offer. Every role, reviewer, and decision lives in one accountable
            workflow.
          </p>
        </div>

        <StaffLoginProductPreview />
      </div>

      <div
        className='relative z-[1] flex flex-wrap items-center justify-center gap-3 font-sans text-xs tracking-wide text-ink-3'
        aria-hidden
      >
        {STAFF_LOGIN_BRAND_STATS.map((stat, index) => (
          <Fragment key={stat.label}>
            {index > 0 ? <span className='text-ink-4'>·</span> : null}
            <span>
              <span className='font-medium text-ink'>{stat.value}</span> {stat.label}
            </span>
          </Fragment>
        ))}
      </div>
    </section>
  );
}
