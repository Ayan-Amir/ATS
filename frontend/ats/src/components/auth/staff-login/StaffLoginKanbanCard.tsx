import { StaffLoginPreviewAvatar } from '#/components/auth/staff-login/StaffLoginPreviewAvatar';
import { StaffLoginPreviewBadge } from '#/components/auth/staff-login/StaffLoginPreviewBadge';
import { StaffLoginPreviewScoreBar } from '#/components/auth/staff-login/StaffLoginPreviewScoreBar';
import type { StaffLoginKanbanCardProps } from '#/types/auth/staffLoginKanbanCard.types';

export function StaffLoginKanbanCard({
  name,
  initials,
  tone,
  score,
  scoreHighlight,
  badge,
  badgeVariant,
  lifted,
}: StaffLoginKanbanCardProps) {
  return (
    <div
      className={`mb-2 flex flex-col gap-2 rounded-[10px] border border-line bg-cats-white p-2.5 shadow-sh-1 last:mb-0 ${
        lifted
          ? '-translate-y-1 -rotate-[1.4deg] border-[color-mix(in_srgb,var(--red)_30%,var(--line))] [box-shadow:var(--sh-2),0_0_0_2px_var(--red-ring)]'
          : ''
      }`}
    >
      <div className='flex min-w-0 items-center gap-2'>
        <StaffLoginPreviewAvatar initials={initials} tone={tone} />
        <span className='min-w-0 truncate text-xs font-medium leading-tight text-ink'>{name}</span>
      </div>
      <div className='flex flex-wrap items-center justify-between gap-x-1.5 gap-y-1.5'>
        <StaffLoginPreviewScoreBar value={score} highlight={scoreHighlight} />
        <StaffLoginPreviewBadge variant={badgeVariant}>{badge}</StaffLoginPreviewBadge>
      </div>
    </div>
  );
}
