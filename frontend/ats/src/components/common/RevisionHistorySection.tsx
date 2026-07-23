import type { JSX } from 'react';

import { History } from 'lucide-react';

import { STAFF_ROLE, STAFF_ROLE_LABEL } from '#/constants';
import type { RevisionHistorySectionProps } from '#/types/jobs/revisionHistory.types';

export function RevisionHistorySection({ entries }: RevisionHistorySectionProps): JSX.Element | null {
  if (entries.length === 0) return null;

  return (
    <div className='mb-4 rounded-card border border-line bg-cats-white p-5 shadow-sh-1'>
      <div className='mb-2.5 flex items-center gap-2'>
        <History size={16} strokeWidth={1.6} className='text-ink-3' />
        <p className='text-sm font-semibold text-ink'>Revision history</p>
      </div>
      <ul className='flex flex-col gap-3'>
        {entries.map(entry => (
          <li key={entry.id} className='rounded-[10px] border border-line bg-surface-2 p-3.5'>
            <div className='flex flex-wrap items-center gap-x-2 gap-y-1'>
              <span className='rounded-full bg-warning-tint px-2 py-0.5 text-[11px] font-semibold text-warning'>
                {`Revision ${entry.sequence}`}
              </span>
              <span className='text-xs font-medium text-ink'>
                {entry.requestedBy ?? STAFF_ROLE_LABEL[STAFF_ROLE.TA_MANAGER]}
              </span>
              <span className='text-xs text-ink-4'>{entry.requestedAt}</span>
            </div>
            <p className='mt-1.5 text-xs leading-relaxed text-ink-2'>{entry.comment}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
