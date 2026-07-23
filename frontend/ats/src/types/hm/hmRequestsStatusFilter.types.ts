import type { RequestStatusFilter, RequestStatusFilterItem } from '#/types/jobs/jobRequest.types';

export interface HMRequestsStatusFilterProps {
  value: RequestStatusFilter;
  options: readonly RequestStatusFilterItem[];
  onValueChange: (status: RequestStatusFilter) => void;
}
