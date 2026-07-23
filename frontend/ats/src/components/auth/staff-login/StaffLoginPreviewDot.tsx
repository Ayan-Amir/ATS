import { Button } from '#/components/ui/Button';
import type { StaffLoginPreviewDotProps } from '#/types/auth/staffLoginPreviewDot.types';
import { cn } from '#/utils/utils';

export function StaffLoginPreviewDot({ index, isActive, onSelect }: StaffLoginPreviewDotProps) {
  const handleClick = () => {
    onSelect(index);
  };

  return (
    <Button
      type='button'
      variant='ghost'
      className={cn(
        'h-1.5 min-h-0 min-w-0 rounded-pill border-none p-0 shadow-none transition-[width,background-color] duration-[var(--dur)] ease-[var(--ease)] hover:text-inherit active:scale-100 focus-visible:ring-0 focus-visible:shadow-[0_0_0_var(--ring-w)_var(--red-ring)]',
        isActive
          ? 'w-[30px] bg-red hover:bg-red'
          : 'w-[22px] bg-[color-mix(in_srgb,var(--red)_16%,var(--line))] hover:bg-[color-mix(in_srgb,var(--red)_36%,var(--line))]'
      )}
      aria-label={`Show preview ${index + 1}`}
      aria-current={isActive ? 'true' : undefined}
      onClick={handleClick}
    />
  );
}
