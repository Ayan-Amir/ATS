import type { JSX } from 'react';

import type { PipelineBoardCardProps } from '#/types/ta/pipelines.types';

export function PipelineBoardCard({ card }: PipelineBoardCardProps): JSX.Element {
  return (
    <div className='mb-2 flex flex-col gap-2 rounded-[10px] border border-line bg-cats-white p-2.5 shadow-sh-1'>
      <div className='flex items-center gap-2'>
        <span
          className={`flex size-6 flex-none items-center justify-center rounded-full text-[10px] font-semibold text-av-ink ${card?.avatarTone}`}
        >
          {card?.initials}
        </span>
        <span className='truncate text-xs font-medium text-ink'>{card?.name}</span>
      </div>
      <div className='flex items-center justify-end'>
        <span
          className={`inline-flex h-5 items-center rounded-pill border px-2 font-sans text-[10px] ${card?.badge?.bg} ${card?.badge?.border} ${card?.badge?.color}`}
        >
          {card?.badge?.label}
        </span>
      </div>
    </div>
  );
}
