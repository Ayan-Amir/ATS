import type { JSX } from 'react';

import { JobDetailBackNav } from '#/components/hm/job-detail/JobDetailBackNav';
import { PipelineBoardColumn } from '#/components/ta/PipelineBoardColumn';
import { usePipelineBoard } from '#/hooks/ta/usePipelineBoard';

export default function PipelineBoard(): JSX.Element {
  const { title, roundsSummary, columns, isPending, isError, handleBackClick } = usePipelineBoard();

  return (
    <div>
      <JobDetailBackNav onBack={handleBackClick} label='Pipelines' />

      {isPending ? (
        <div className='py-12 text-center text-sm text-ink-4'>Loading…</div>
      ) : isError ? (
        <p className='text-sm text-ink-3'>Pipeline not found.</p>
      ) : (
        <>
          <h1 className='text-[22px] font-semibold tracking-[-0.015em] text-ink'>{`${title} — Pipeline`}</h1>
          <p className='mb-5 mt-0.5 text-sm text-ink-3'>{roundsSummary}</p>

          <div
            className='grid gap-3.5'
            style={{ gridTemplateColumns: `repeat(${Math.max(columns.length, 1)}, minmax(0, 1fr))` }}
          >
            {columns.map(column => (
              <PipelineBoardColumn key={column.key} column={column} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
