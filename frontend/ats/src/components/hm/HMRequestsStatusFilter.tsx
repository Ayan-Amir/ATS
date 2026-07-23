import type { JSX } from 'react';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '#/components/ui/select';
import type { HMRequestsStatusFilterProps } from '#/types/hm/hmRequestsStatusFilter.types';
import type { RequestStatusFilter } from '#/types/jobs/jobRequest.types';

const STATUS_FILTER_ID = 'hm-requests-status-filter';

export function HMRequestsStatusFilter({ value, options, onValueChange }: HMRequestsStatusFilterProps): JSX.Element {
  const handleValueChange = (next: string) => {
    onValueChange(next as RequestStatusFilter);
  };

  return (
    <div className='flex flex-col gap-1.5'>
      <label htmlFor={STATUS_FILTER_ID} className='label'>
        Status
      </label>
      <Select value={value} onValueChange={handleValueChange}>
        <SelectTrigger id={STATUS_FILTER_ID} className='w-[220px]' aria-label='Filter by status'>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map(option => (
            <SelectItem key={option.key} value={option.key}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
