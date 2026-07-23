import { StaffLoginPreviewDot } from '#/components/auth/staff-login/StaffLoginPreviewDot';
import type { StaffLoginPreviewDotsProps } from '#/types/auth/staffLoginPreviewDots.types';

export function StaffLoginPreviewDots({ activeIndex, count, onSelect, onKeyDown }: StaffLoginPreviewDotsProps) {
  return (
    <div className='mt-3.5 flex justify-center gap-2' role='group' aria-label='Choose a preview' onKeyDown={onKeyDown}>
      {Array.from({ length: count }, (_, index) => (
        <StaffLoginPreviewDot key={index} index={index} isActive={index === activeIndex} onSelect={onSelect} />
      ))}
    </div>
  );
}
