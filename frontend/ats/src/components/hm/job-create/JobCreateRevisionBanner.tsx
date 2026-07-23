import type { JSX } from 'react';

import { AlertTriangle } from 'lucide-react';

import { STAFF_ROLE, STAFF_ROLE_LABEL } from '#/constants';
import type { JobCreateRevisionBannerProps } from '#/types/hm/jobCreateWizard.types';

export function JobCreateRevisionBanner({ comment }: JobCreateRevisionBannerProps): JSX.Element {
  return (
    <div className='mb-4 flex gap-3 rounded-[10px] border border-warning-line bg-warning-tint p-3.5'>
      <AlertTriangle size={18} strokeWidth={1.6} className='mt-0.5 flex-none text-warning' />
      <div>
        <p className='text-xs font-semibold text-warning'>
          {`Revision requested by ${STAFF_ROLE_LABEL[STAFF_ROLE.TA_MANAGER]}`}
        </p>
        <p className='mt-1 text-xs leading-relaxed text-warning/90'>
          {comment ?? 'Update your request and resubmit for approval.'}
        </p>
      </div>
    </div>
  );
}
