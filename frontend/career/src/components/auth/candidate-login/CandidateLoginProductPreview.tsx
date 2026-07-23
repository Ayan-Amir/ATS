import type { ReactNode } from 'react';

import { CandidateLoginApplicationStatusPreview } from '#/components/auth/candidate-login/CandidateLoginApplicationStatusPreview';
import { CandidateLoginOfferPreview } from '#/components/auth/candidate-login/CandidateLoginOfferPreview';
import { CandidateLoginPendingActionsPreview } from '#/components/auth/candidate-login/CandidateLoginPendingActionsPreview';
import { CandidateLoginPreviewDots } from '#/components/auth/candidate-login/CandidateLoginPreviewDots';
import { CANDIDATE_LOGIN_PREVIEW_CAPTIONS, CANDIDATE_LOGIN_SLIDE_IDS } from '#/constants';
import { useCandidateLoginPreviewRotation } from '#/hooks/auth/useCandidateLoginPreviewRotation';
import { cn } from '#/utils/utils';

const SLIDES: ReactNode[] = [
  <CandidateLoginApplicationStatusPreview key='status' />,
  <CandidateLoginPendingActionsPreview key='actions' />,
  <CandidateLoginOfferPreview key='offer' />,
];

export function CandidateLoginProductPreview() {
  const {
    activeIndex,
    handleDotKeyDown,
    handleDotSelect,
    handlePreviewFocusIn,
    handlePreviewFocusOut,
    handlePreviewMouseEnter,
    handlePreviewMouseLeave,
    slideCount,
  } = useCandidateLoginPreviewRotation();

  return (
    <div className='my-1 self-center w-full max-w-[400px]'>
      <div
        className='relative w-full h-[226px]'
        aria-label='Candidate portal preview'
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
              key={CANDIDATE_LOGIN_SLIDE_IDS[index]}
              className={cn(
                'absolute inset-0 opacity-0 invisible transition-opacity duration-[var(--dur)] ease-[var(--ease)]',
                isActive && 'opacity-100 visible'
              )}
              aria-roledescription='slide'
              aria-hidden={index !== activeIndex}
            >
              {slide}
            </div>
          );
        })}
      </div>

      <div className='relative min-h-11 mt-3.5' aria-live='polite'>
        {CANDIDATE_LOGIN_PREVIEW_CAPTIONS.map((caption, index) => {
          const isActive = index === activeIndex;
          return (
            <p
              key={caption.id}
              className={cn(
                'absolute inset-0 text-center text-[var(--fs-body)] text-ink-2 leading-[1.45] opacity-0 invisible transition-opacity duration-[var(--dur)] ease-[var(--ease)]',
                isActive && 'opacity-100 visible'
              )}
              aria-hidden={!isActive}
            >
              <span className='mr-2 font-sans text-xs uppercase tracking-[0.06em] text-ink-4'>{caption.label}</span>
              {caption.text}
            </p>
          );
        })}
      </div>

      <CandidateLoginPreviewDots
        activeIndex={activeIndex}
        count={slideCount}
        onSelect={handleDotSelect}
        onKeyDown={handleDotKeyDown}
      />
    </div>
  );
}
