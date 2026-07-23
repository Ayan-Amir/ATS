import type { JSX } from 'react';

import { ArrowLeft } from 'lucide-react';

import { Button } from '#/components/ui/Button';
import { HM_JOB_REQUEST_LABEL } from '#/constants';
import type { JobDetailBackNavProps } from '#/types/hm/jobDetail.types';

export function JobDetailBackNav({ onBack, label = HM_JOB_REQUEST_LABEL }: JobDetailBackNavProps): JSX.Element {
  return (
    <Button
      type='button'
      variant='ghost'
      onClick={onBack}
      className='mb-4 h-auto gap-1.5 p-0 text-[13px] text-ink-3 hover:bg-transparent hover:text-ink'
    >
      <ArrowLeft size={15} strokeWidth={1.6} />
      Back to {label}
    </Button>
  );
}
