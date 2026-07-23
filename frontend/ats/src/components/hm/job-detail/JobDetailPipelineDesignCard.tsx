import type { JSX } from 'react';

import type { JobDetailPipelineDesignCardProps } from '#/types/hm/jobDetail.types';

export function JobDetailPipelineDesignCard({ roundsSummary, rounds }: JobDetailPipelineDesignCardProps): JSX.Element {
  const sortedRounds = rounds?.slice()?.sort((a, b) => a.order - b.order) ?? [];

  return (
    <div className='mb-4 rounded-card border border-line bg-cats-white p-5 shadow-sh-1'>
      <div className='mb-2.5 text-sm font-semibold text-ink'>Pipeline design</div>
      <p className='text-[13.5px] leading-loose text-ink-2'>{roundsSummary}</p>
      {sortedRounds.length > 0 && (
        <div className='mt-4 flex flex-col gap-3'>
          {sortedRounds.map((round, i) => (
            <div key={round?.id ?? i} className='rounded-[10px] border border-line p-3.5'>
              <div className='flex items-center gap-2.5'>
                <span className='flex-none font-sans text-xs text-ink-4'>Round {i + 1}</span>
                <span className='text-sm font-medium text-ink'>{round?.name}</span>
              </div>
              {round?.dimensions?.length > 0 && (
                <div className='mt-2.5 flex flex-wrap gap-2'>
                  {round.dimensions
                    .slice()
                    .sort((a, b) => a.order - b.order)
                    .map(dimension => (
                      <span
                        key={dimension?.id ?? dimension?.name}
                        className='inline-flex h-6 items-center rounded-pill border border-line bg-neutral-tint px-2.5 text-xs text-ink-2'
                      >
                        {dimension?.name}
                      </span>
                    ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
