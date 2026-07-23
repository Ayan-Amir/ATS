export type StaffLoginPreviewAvatarTone = 'av-1' | 'av-2' | 'av-3' | 'av-4' | 'av-5';

export interface StaffLoginPreviewAvatarProps {
  initials: string;
  tone: StaffLoginPreviewAvatarTone;
  className?: string;
}
