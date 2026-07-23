import type { JobOpeningRequest } from '#/types/jobs/jobRequest.types';

export interface HMRequestCardProps {
  req: JobOpeningRequest;
  onView: (id: number) => void;
  /** Omit for read-only consumers — draft/edit actions are hidden without them. */
  onResume?: (id: number) => void;
  onDelete?: (id: number) => void;
  /** TA Manager queue: lets onResume also edit a request that's pending approval, not just draft/revision. */
  allowManagerEdit?: boolean;
}
