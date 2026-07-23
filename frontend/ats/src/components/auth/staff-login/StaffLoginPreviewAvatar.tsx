import type { StaffLoginPreviewAvatarProps } from '#/types/auth/staffLoginPreviewAvatar.types';
import { cn } from '#/utils/utils';

export function StaffLoginPreviewAvatar({ initials, tone, className }: StaffLoginPreviewAvatarProps) {
  return (
    <span
      className={cn(
        'inline-flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-full font-sans text-[10px] font-semibold text-av-ink',
        tone === 'av-1' && 'bg-av-1',
        tone === 'av-2' && 'bg-av-2',
        tone === 'av-3' && 'bg-av-3',
        tone === 'av-4' && 'bg-av-4',
        tone === 'av-5' && 'bg-av-5',
        className
      )}
    >
      {initials}
    </span>
  );
}
