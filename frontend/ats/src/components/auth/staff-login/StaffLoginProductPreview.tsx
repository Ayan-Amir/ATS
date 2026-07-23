import type { ReactNode } from 'react';

import { StaffLoginKanbanPreview } from '#/components/auth/staff-login/StaffLoginKanbanPreview';
import { StaffLoginPreviewDots } from '#/components/auth/staff-login/StaffLoginPreviewDots';
import { StaffLoginReferralsPreview } from '#/components/auth/staff-login/StaffLoginReferralsPreview';
import { StaffLoginScorecardsPreview } from '#/components/auth/staff-login/StaffLoginScorecardsPreview';
import { SLIDE_IDS, STAFF_LOGIN_PREVIEW_CAPTIONS } from '#/constants';
import { useStaffLoginPreviewRotation } from '#/hooks/auth/useStaffLoginPreviewRotation';
import { cn } from '#/utils/utils';

const SLIDES: ReactNode[] = [
  <StaffLoginKanbanPreview key='kanban' />,
  <StaffLoginReferralsPreview key='referrals' />,
  <StaffLoginScorecardsPreview key='scorecards' />,
];

export function StaffLoginProductPreview() {
  const {
    activeIndex,
    handleDotKeyDown,
    handleDotSelect,
    handlePreviewFocusIn,
    handlePreviewFocusOut,
    handlePreviewMouseEnter,
    handlePreviewMouseLeave,
    slideCount,
  } = useStaffLoginPreviewRotation();

  return (
    <div className='mx-auto my-1 w-full max-w-[400px]'>
      <div
        className='relative h-[272px] w-full'
        aria-label='Product preview'
        role='group'
        onMouseEnter={handlePreviewMouseEnter}
        onMouseLeave={handlePreviewMouseLeave}
        onFocusCapture={handlePreviewFocusIn}
        onBlurCapture={handlePreviewFocusOut}
      >
        {SLIDES.map((slide, index) => {
          const isActive = index === activeIndex;
          return (
            <div
              key={SLIDE_IDS[index]}
              className={cn(
                'absolute inset-0 transition-opacity duration-[var(--dur)] ease-[var(--ease)]',
                isActive ? 'visible opacity-100' : 'invisible opacity-0'
              )}
              aria-roledescription='slide'
              aria-hidden={!isActive}
            >
              <div className='rounded-card-lg border border-line bg-cats-white p-4 shadow-sh-1'>{slide}</div>
            </div>
          );
        })}
      </div>

      <div className='relative mt-3.5 min-h-11' aria-live='polite'>
        {STAFF_LOGIN_PREVIEW_CAPTIONS.map((caption, index) => {
          const isActive = index === activeIndex;
          return (
            <p
              key={caption.id}
              className={cn(
                'absolute inset-0 text-center text-sm leading-snug text-ink-2 transition-opacity duration-[var(--dur)] ease-[var(--ease)]',
                isActive ? 'visible opacity-100' : 'invisible opacity-0'
              )}
              aria-hidden={!isActive}
            >
              <span className='mr-2 font-sans text-xs uppercase tracking-[0.06em] text-ink-4'>{caption.label}</span>
              {caption.text}
            </p>
          );
        })}
      </div>

      <StaffLoginPreviewDots
        activeIndex={activeIndex}
        count={slideCount}
        onSelect={handleDotSelect}
        onKeyDown={handleDotKeyDown}
      />
    </div>
  );
}
