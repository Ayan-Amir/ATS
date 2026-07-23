import type { KeyboardEvent } from 'react';

export interface StaffLoginPreviewDotsProps {
  activeIndex: number;
  count: number;
  onSelect: (index: number) => void;
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
}
