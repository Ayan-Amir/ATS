import type { JSX } from 'react';

import { ListPagination } from '#/components/common/ListPagination';
import { HMOverviewTableSkeleton } from '#/components/hm/HMOverviewTableSkeleton';
import { PipelinesTableRow } from '#/components/ta/PipelinesTableRow';
import { PIPELINES_TABLE_HEADERS } from '#/constants';
import { usePipelinesList } from '#/hooks/ta/usePipelinesList';

export default function PipelinesList(): JSX.Element {
  const { rows, totalCount, page, pageCount, isPending, handlePageChange, handleOpenBoard } = usePipelinesList();

  return (
    <div>
      <div className='mb-5'>
        <h1 className='text-[22px] font-semibold tracking-[-0.015em] text-ink'>Pipelines</h1>
        <p className='mt-0.5 text-sm text-ink-3'>
          {isPending ? 'Loading…' : `${totalCount} role${totalCount !== 1 ? 's' : ''} with a candidate pipeline`}
        </p>
      </div>

      <div className='overflow-hidden rounded-card border border-line bg-cats-white shadow-sh-1' aria-busy={isPending}>
        {isPending ? (
          <HMOverviewTableSkeleton />
        ) : rows.length === 0 ? (
          <div className='py-12 text-center text-sm text-ink-4'>No pipelines yet.</div>
        ) : (
          <table className='w-full border-collapse text-sm'>
            <thead>
              <tr>
                {PIPELINES_TABLE_HEADERS.map(header => (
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
              {rows.map(req => (
                <PipelinesTableRow key={req.id} req={req} onOpen={handleOpenBoard} />
              ))}
            </tbody>
          </table>
        )}
      </div>

      {!isPending && (
        <ListPagination page={page} pageCount={pageCount} onPageChange={handlePageChange} className='mt-5' />
      )}
    </div>
  );
}
