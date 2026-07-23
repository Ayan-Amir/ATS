import type { JobPosting } from '#/types/jobs/jobPosting.types';

export type CareerJobCardProps = {
  posting: JobPosting;
  /** Posting-scoped apply URL. When omitted, Apply renders disabled (flow not yet shipped). */
  applyHref?: string;
};
