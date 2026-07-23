import type { JobOpeningRequest } from '#/types/jobs/jobRequest.types';

export interface HMOverviewTableRowProps {
  req: JobOpeningRequest;
  onView: (id: number) => void;
  /** Omit to hide the Edit action (e.g. on read-only TA overview). */
  onEdit?: (id: number) => void;
}
