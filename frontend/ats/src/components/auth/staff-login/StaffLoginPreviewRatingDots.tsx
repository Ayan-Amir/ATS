import { RATING_DOT_COUNT } from '#/constants';
import type { StaffLoginPreviewRatingDotsProps } from '#/types/auth/staffLoginPreviewRatingDots.types';
import { cn } from '#/utils/utils';

export function StaffLoginPreviewRatingDots({ filled }: StaffLoginPreviewRatingDotsProps) {
  return (
    <span className='inline-flex gap-1'>
      {Array.from({ length: RATING_DOT_COUNT }, (_, index) => (
        <span
          key={index}
          className={cn(
            'size-3.5 rounded border border-line',
            index < filled ? 'border-ink-2 bg-ink-2' : 'bg-cats-white'
          )}
        />
      ))}
    </span>
  );
}
