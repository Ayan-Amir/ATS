import type { JSX } from 'react';

import { PipelineBoardCard } from '#/components/ta/PipelineBoardCard';
import type { PipelineBoardColumnProps } from '#/types/ta/pipelines.types';

export function PipelineBoardColumn({ column }: PipelineBoardColumnProps): JSX.Element {
  return (
    <div className='min-h-[120px] min-w-0 rounded-[14px] border border-line-2 bg-surface-2 p-2.5'>
      <div className='mb-2.5 flex items-center justify-between px-0.5 font-sans text-[10px] uppercase tracking-[0.06em] text-ink-3'>
        <span className='truncate'>{column?.name}</span>
        <span className='text-ink-4'>{column?.count}</span>
      </div>
      {column?.items?.map(card => (
        <PipelineBoardCard key={card.id} card={card} />
      ))}
    </div>
  );
}
