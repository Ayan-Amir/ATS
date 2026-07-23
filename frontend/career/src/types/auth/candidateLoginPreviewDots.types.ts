import type { KeyboardEvent } from 'react';

export interface CandidateLoginPreviewDotsProps {
  activeIndex: number;
  count: number;
  onSelect: (index: number) => void;
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
}
