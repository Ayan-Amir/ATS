import type { JobRequestBadgeStyle } from '#/constants/generic';
import type { JobOpeningRequest } from '#/types/jobs/jobRequest.types';

export interface PipelinesTableRowProps {
  req: JobOpeningRequest;
  onOpen: (id: number) => void;
}

export interface PipelineBoardCardView {
  id: number;
  name: string;
  initials: string;
  avatarTone: string;
  badge: JobRequestBadgeStyle;
}

export interface PipelineBoardColumnView {
  key: string;
  name: string;
  count: number;
  items: PipelineBoardCardView[];
}

export interface PipelineBoardColumnProps {
  column: PipelineBoardColumnView;
}

export interface PipelineBoardCardProps {
  card: PipelineBoardCardView;
}
