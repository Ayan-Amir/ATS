import type { TAQueueTab } from '#/constants/generic';

export interface TAQueueTabsProps {
  active: TAQueueTab;
  onTabChange: (tab: TAQueueTab) => void;
}
