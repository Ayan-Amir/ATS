export type StaffLoginPreviewBadgeVariant = 'neutral' | 'success' | 'info';

export interface StaffLoginPreviewBadgeProps {
  children: string;
  variant: StaffLoginPreviewBadgeVariant;
}
