import { Button } from '#/components/ui/Button';
import { CANDIDATE_LOGIN_PREVIEW_DOT_LABELS } from '#/constants';
import type { CandidateLoginPreviewDotProps } from '#/types/auth/candidateLoginPreviewDot.types';
import { cn } from '#/utils/utils';

export function CandidateLoginPreviewDot({ index, isActive, onSelect }: CandidateLoginPreviewDotProps) {
  const handleClick = () => {
    onSelect(index);
  };

  const previewLabel = CANDIDATE_LOGIN_PREVIEW_DOT_LABELS[index] ?? `preview ${index + 1}`;

  return (
    <Button
      type='button'
      variant='ghost'
      className={cn(
        'h-1.5 min-h-0 w-6 min-w-0 cursor-pointer rounded-full border-0 bg-[color-mix(in_srgb,var(--red)_16%,var(--line))] p-0 shadow-none transition-all duration-[var(--dur)] ease-[var(--ease)] hover:bg-[color-mix(in_srgb,var(--red)_36%,var(--line))] hover:text-inherit active:scale-100 focus-visible:shadow-[0_0_0_var(--ring-w)_var(--red-ring)] focus-visible:ring-0',
        isActive && 'w-8 bg-red hover:bg-red'
      )}
      aria-label={`Show preview ${index + 1}: ${previewLabel}`}
      aria-current={isActive ? 'true' : undefined}
      onClick={handleClick}
    />
  );
}
