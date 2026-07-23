import type { JSX } from 'react';

import type { RecruiterPerformanceTableRowProps } from '#/types/ta/recruiterPerformance.types';
import { initialsFromNames, staffUserFullName } from '#/utils';

export function RecruiterPerformanceTableRow({ row }: RecruiterPerformanceTableRowProps): JSX.Element {
  return (
    <tr>
      <td className='border-b border-line-2 px-4 py-3'>
        <div className='flex items-center gap-2.5'>
          <span className='flex size-7 flex-none items-center justify-center rounded-full bg-av-2 text-[11px] font-semibold text-av-ink'>
            {initialsFromNames(row.firstName, row.lastName)}
          </span>
          <span className='font-medium'>{staffUserFullName(row)}</span>
        </div>
      </td>
      <td className='border-b border-line-2 px-4 py-3 font-medium text-ink'>{row.activeCount}</td>
      <td className='border-b border-line-2 px-4 py-3 font-medium text-success'>{row.closedHiredCount}</td>
      <td className='border-b border-line-2 px-4 py-3 text-ink-3'>{row.candidateCount}</td>
      <td className='border-b border-line-2 px-4 py-3 text-ink-3'>{`${row.openingsFilled}/${row.openingsTotal}`}</td>
    </tr>
  );
}
