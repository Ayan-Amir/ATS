import type { JSX } from 'react';

import { Eye, Pencil } from 'lucide-react';

import { JOB_REQUEST_STATUS, JOB_REQUEST_STATUS_BADGE, JOB_REQUEST_URGENCY_BADGE } from '#/constants';
import type { HMOverviewTableRowProps } from '#/types/hm/hmOverviewTableRow.types';
import { formatDate } from '#/utils';

export function HMOverviewTableRow({ req, onView, onEdit }: HMOverviewTableRowProps): JSX.Element {
  const status = JOB_REQUEST_STATUS_BADGE[req.status];
  const urgency = JOB_REQUEST_URGENCY_BADGE[req.urgency];
  const title = req.title;
  const canEdit =
    Boolean(onEdit) &&
    (req.status === JOB_REQUEST_STATUS.DRAFT || req.status === JOB_REQUEST_STATUS.REVISION_REQUESTED);

  const handleViewClick = () => onView(req.id);

  const handleEditClick = () => onEdit?.(req.id);

  return (
    <tr>
      <td className='border-b border-line-2 px-4 py-3'>
        <div className='font-medium'>{title}</div>
      </td>
      <td className='border-b border-line-2 px-4 py-3'>
        <span
          className={`inline-flex h-6 items-center rounded-pill border px-2 font-sans text-xs ${status.bg} ${status.border} ${status.color}`}
        >
          {status.label}
        </span>
      </td>
      <td className='border-b border-line-2 px-4 py-3'>
        <span
          className={`inline-flex h-5 items-center rounded-pill border px-2 font-sans text-[10px] ${urgency.bg} ${urgency.border} ${urgency.color}`}
        >
          {urgency.label}
        </span>
      </td>
      <td className='border-b border-line-2 px-4 py-3 font-sans text-xs text-ink-3'>{formatDate(req.created)}</td>
      <td className='border-b border-line-2 px-4 py-3 text-ink-3'>{req.numberOfOpenings}</td>
      <td className='border-b border-line-2 px-4 py-3 text-left'>
        <div className='flex items-center gap-1.5'>
          <button
            type='button'
            onClick={handleViewClick}
            className='inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-cats-white px-3 font-sans text-xs font-medium text-ink transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-ring'
          >
            <Eye size={14} strokeWidth={2} />
            View
          </button>
          {canEdit && (
            <button
              type='button'
              onClick={handleEditClick}
              className='inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-cats-white px-3 font-sans text-xs font-medium text-ink transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-ring'
            >
              <Pencil size={14} strokeWidth={2} />
              Edit
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}
