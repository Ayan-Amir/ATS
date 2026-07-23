import type { JSX } from 'react';

import { Download } from 'lucide-react';

import { HMOverviewTableSkeleton } from '#/components/hm/HMOverviewTableSkeleton';
import { RecruiterPerformanceTableRow } from '#/components/ta/RecruiterPerformanceTableRow';
import { Button } from '#/components/ui/Button';
import { RECRUITER_PERFORMANCE_TABLE_HEADERS } from '#/constants';
import { useRecruiterPerformance } from '#/hooks/ta/useRecruiterPerformance';

export default function RecruiterPerformance(): JSX.Element {
  const { rows, isPending, isError, handleExportPdf } = useRecruiterPerformance();

  return (
    <div>
      <div className='mb-5 flex items-start justify-between gap-4'>
        <div>
          <h1 className='text-[22px] font-semibold tracking-[-0.015em] text-ink'>Recruiter performance</h1>
          <p className='mt-0.5 text-sm text-ink-3'>How each recruiter&apos;s assigned roles are trending.</p>
        </div>
        <Button
          type='button'
          variant='outline'
          onClick={handleExportPdf}
          className='h-[38px] gap-2 border-line bg-cats-white text-[13px] font-medium text-ink shadow-none hover:bg-surface focus-visible:ring-red-ring print:hidden'
        >
          <Download size={16} strokeWidth={1.6} />
          Export as PDF
        </Button>
      </div>

      <div className='overflow-hidden rounded-card border border-line bg-cats-white shadow-sh-1' aria-busy={isPending}>
        {isPending ? (
          <HMOverviewTableSkeleton />
        ) : isError ? (
          <div className='py-12 text-center text-sm text-ink-4'>Could not load recruiter performance.</div>
        ) : rows.length === 0 ? (
          <div className='py-12 text-center text-sm text-ink-4'>No recruiters yet.</div>
        ) : (
          <table className='w-full border-collapse text-sm'>
            <thead>
              <tr>
                {RECRUITER_PERFORMANCE_TABLE_HEADERS.map(header => (
                  <th
                    key={header}
                    className='border-b border-line bg-surface-2 px-4 py-3 text-left font-sans text-xs uppercase tracking-[0.06em] text-ink-3'
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(row => (
                <RecruiterPerformanceTableRow key={row.id} row={row} />
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
