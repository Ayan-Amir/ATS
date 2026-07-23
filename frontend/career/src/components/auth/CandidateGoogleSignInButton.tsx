'use client';

import SvgGoogleMark from '#/assets/svgs/components/google-mark';
import { Button } from '#/components/ui/Button';
import { useCandidateGoogleSignIn } from '#/hooks/auth/useCandidateGoogleSignIn';
import type { CandidateGoogleSignInButtonProps } from '#/types/auth/candidateGoogleSignInButton.types';
import { cn } from '#/utils/utils';

export function CandidateGoogleSignInButton({ disabled, className }: CandidateGoogleSignInButtonProps) {
  const { isPending, buttonLabel, handleSignInClick } = useCandidateGoogleSignIn();

  return (
    <Button
      type='button'
      variant='outline'
      className={cn(
        'h-[46px] w-full gap-3 rounded-btn border-line bg-cats-white px-4 font-sans text-sm font-medium text-ink shadow-none hover:border-ink-4 hover:bg-surface hover:text-ink active:bg-surface-2 focus-visible:ring-0 focus-visible:shadow-[0_0_0_var(--ring-w)_var(--red-ring)] disabled:opacity-45',
        className
      )}
      disabled={disabled || isPending}
      aria-busy={isPending}
      onClick={handleSignInClick}
    >
      <SvgGoogleMark className='size-[18px] shrink-0' />
      {buttonLabel}
    </Button>
  );
}
