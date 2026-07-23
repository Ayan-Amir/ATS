import type { JSX } from 'react';

import { Button } from '#/components/ui/Button';
import { JOB_REQUEST_STATUS_BADGE, JOB_REQUEST_URGENCY_BADGE } from '#/constants';
import type { PipelinesTableRowProps } from '#/types/ta/pipelines.types';

export function PipelinesTableRow({ req, onOpen }: PipelinesTableRowProps): JSX.Element {
  const status = JOB_REQUEST_STATUS_BADGE[req.status];
  const urgency = JOB_REQUEST_URGENCY_BADGE[req.urgency];
  const title = req.title;

  const handleOpenClick = () => onOpen(req.id);

  return (
    <tr>
      <td className='border-b border-line-2 px-4 py-3'>
        <div className='font-medium'>{title}</div>
      </td>
      <td className='border-b border-line-2 px-4 py-3'>
        <span
          className={`inline-flex h-6 items-center rounded-pill border px-2 font-sans text-xs ${status?.bg} ${status?.border} ${status?.color}`}
        >
          {status?.label}
        </span>
      </td>
      <td className='border-b border-line-2 px-4 py-3'>
        <span
          className={`inline-flex h-5 items-center rounded-pill border px-2 font-sans text-[10px] ${urgency?.bg} ${urgency?.border} ${urgency?.color}`}
        >
          {urgency?.label}
        </span>
      </td>
      <td className='border-b border-line-2 px-4 py-3 text-ink-3'>
        {req?.applicationsCount} candidate{req?.applicationsCount !== 1 ? 's' : ''}
      </td>
      <td className='border-b border-line-2 px-4 py-3 text-left'>
        <Button
          type='button'
          variant='outline'
          size='sm'
          onClick={handleOpenClick}
          className='h-8 rounded-lg border-line bg-cats-white px-3 text-xs text-ink shadow-none hover:bg-surface focus-visible:ring-red-ring'
        >
          Open board
        </Button>
      </td>
    </tr>
  );
}
