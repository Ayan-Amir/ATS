import type {
  StaffLoginPreviewBadgeProps,
  StaffLoginPreviewBadgeVariant,
} from '#/types/auth/staffLoginPreviewBadge.types';
import { cn } from '#/utils/utils';

const variantClasses: Record<StaffLoginPreviewBadgeVariant, string> = {
  neutral: 'border-neutral-line bg-neutral-tint text-neutral',
  success: 'border-success-line bg-success-tint text-success',
  info: 'border-info-line bg-info-tint text-info',
};

export function StaffLoginPreviewBadge({ children, variant }: StaffLoginPreviewBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex h-5 items-center whitespace-nowrap rounded-pill border px-2 font-sans text-[10px] font-medium tracking-wide',
        variantClasses[variant]
      )}
    >
      {children}
    </span>
  );
}
