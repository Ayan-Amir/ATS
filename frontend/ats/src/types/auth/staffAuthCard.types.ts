import type { ReactNode } from 'react';

export interface StaffAuthCardProps {
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
}
