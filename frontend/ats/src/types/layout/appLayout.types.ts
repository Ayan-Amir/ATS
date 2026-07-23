import type { LucideIcon } from 'lucide-react';

export interface AppLayoutNavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

export interface AppLayoutSidebarProps {
  expanded: boolean;
  onToggleExpanded: () => void;
}
