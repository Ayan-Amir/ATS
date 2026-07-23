import type { StaffLoginPreviewAvatarTone } from '#/types/auth/staffLoginPreviewAvatar.types';
import type { StaffLoginPreviewBadgeVariant } from '#/types/auth/staffLoginPreviewBadge.types';

export interface StaffLoginKanbanCardProps {
  name: string;
  initials: string;
  tone: Extract<StaffLoginPreviewAvatarTone, 'av-1' | 'av-2' | 'av-4' | 'av-5'>;
  score: number;
  scoreHighlight?: boolean;
  badge: string;
  badgeVariant: StaffLoginPreviewBadgeVariant;
  lifted?: boolean;
}
