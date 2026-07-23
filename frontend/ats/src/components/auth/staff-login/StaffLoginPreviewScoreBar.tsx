import type { StaffLoginPreviewScoreBarProps } from '#/types/auth/staffLoginPreviewScoreBar.types';
import { cn } from '#/utils/utils';

export function StaffLoginPreviewScoreBar({ value, highlight }: StaffLoginPreviewScoreBarProps) {
  return (
    <span className='inline-flex items-center gap-[5px]'>
      <span className='h-1 w-[38px] overflow-hidden rounded-pill bg-line'>
        <span
          className={cn('block h-full rounded-pill', highlight ? 'bg-red' : 'bg-ink-3')}
          style={{ width: `${value}%` }}
        />
      </span>
      <span className='font-sans text-[10px] text-ink-2'>{value}</span>
    </span>
  );
}
