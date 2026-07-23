import type { JSX } from 'react';

import type { TARecruiterSectionProps } from '#/types/ta/taRecruiterSection.types';
import { initialsFromFullName } from '#/utils';

export function TARecruiterSection({ recruiterName }: TARecruiterSectionProps): JSX.Element {
  return (
    <div className='mb-4 rounded-card border border-line bg-cats-white p-5 shadow-sh-1'>
      <p className='mb-2.5 text-sm font-semibold text-ink'>Recruiter</p>
      <div className='flex items-center gap-2.5'>
        <span className='flex size-8 flex-none items-center justify-center rounded-full bg-surface-2 text-[11px] font-semibold text-ink-2'>
          {initialsFromFullName(recruiterName)}
        </span>
        <p className='text-[14px] font-medium text-ink'>{recruiterName}</p>
      </div>
    </div>
  );
}
