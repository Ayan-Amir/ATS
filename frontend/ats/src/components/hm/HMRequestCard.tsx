import type { JSX, MouseEvent } from 'react';

import { Eye, Trash2 } from 'lucide-react';

import { JobCardMarkdownDescription } from '#/components/markdown/JobCardMarkdownDescription';
import { Button } from '#/components/ui/Button';
import { JOB_REQUEST_STATUS, JOB_REQUEST_STATUS_BADGE, JOB_REQUEST_URGENCY_BADGE } from '#/constants';
import type { HMRequestCardProps } from '#/types/hm/hmRequestCard.types';

export function HMRequestCard({ req, onView, onResume, onDelete, allowManagerEdit }: HMRequestCardProps): JSX.Element {
  const status = JOB_REQUEST_STATUS_BADGE[req.status];
  const urgency = JOB_REQUEST_URGENCY_BADGE[req.urgency];
  const isDraft = req.status === JOB_REQUEST_STATUS.DRAFT && Boolean(onResume);
  const isRevision = req.status === JOB_REQUEST_STATUS.REVISION_REQUESTED && Boolean(onResume);
  const isManagerEditable = allowManagerEdit && req.status === JOB_REQUEST_STATUS.PENDING_APPROVAL && Boolean(onResume);
  const canEdit = isDraft || isRevision || isManagerEditable;
  // The hiring manager can delete their job request in any status, including approved or posted.
  const canDelete = Boolean(onDelete);

  const title = req.title;
  const description = req.description;

  const handleCardClick = () => onView(req.id);

  const handleActionsClick = (e: MouseEvent) => e.stopPropagation();

  const handleResumeClick = () => onResume?.(req.id);

  const handleViewClick = () => onView(req.id);

  const handleEditClick = () => onResume?.(req.id);

  const handleDeleteClick = () => onDelete?.(req.id);

  return (
    <div className='h-full'>
      <div
        onClick={handleCardClick}
        className='relative flex h-full cursor-pointer flex-col gap-3.5 rounded-card border border-line bg-cats-white p-5 shadow-sh-1 transition-shadow hover:shadow-sh-2'
      >
        <div className='flex items-start justify-between gap-2.5 absolute top-[20px] right-[20px]'>
          <span className='font-sans text-xs font-medium tracking-[0.04em] text-ink-4' />
          <span
            className={`inline-flex h-5 flex-none items-center rounded-pill border px-2 font-sans text-[10px] ${urgency.bg} ${urgency.border} ${urgency.color}`}
          >
            {urgency.label}
          </span>
        </div>

        <div>
          <div className='text-base font-semibold leading-snug tracking-[-0.01em] text-ink'>{title}</div>
          <JobCardMarkdownDescription
            description={description}
            emptyFallback='—'
            className='mt-1 line-clamp-2 text-xs leading-relaxed text-ink-3'
          />
          <div className='mt-2.5 flex flex-wrap items-center gap-2'>
            <span
              className={`inline-flex h-6 items-center gap-1.5 rounded-pill border px-2 font-sans text-xs ${status.bg} ${status.border} ${status.color}`}
            >
              {status.dot ? <span className={`size-1.5 rounded-full ${status.dot}`} /> : null}
              {status.label}
            </span>
            <span className='font-sans text-xs text-ink-3'>
              {req.numberOfOpenings} opening{req.numberOfOpenings !== 1 ? 's' : ''}
            </span>
          </div>
        </div>

        <div className='mt-auto h-px bg-line-2' />

        <div className='flex items-center justify-between'>
          <div className='text-xs text-ink-3'>
            {req.openingsFilled}/{req.numberOfOpenings} filled
          </div>
          <div className='flex items-center gap-1.5' onClick={handleActionsClick}>
            {isDraft && (
              <Button
                type='button'
                size='sm'
                onClick={handleResumeClick}
                className='h-8 rounded-lg border-red bg-red px-3.5 text-xs text-white hover:bg-red-press focus-visible:ring-red-ring'
              >
                Resume draft
              </Button>
            )}
            {!isDraft && (
              <Button
                type='button'
                variant='outline'
                size='sm'
                onClick={handleViewClick}
                className='h-8 gap-1.5 rounded-lg border-line bg-cats-white px-3 text-xs text-ink shadow-none hover:bg-surface focus-visible:ring-red-ring'
              >
                <Eye size={14} strokeWidth={2} />
                View
              </Button>
            )}
            {/* {canEdit && !isDraft && (
              <Button
                type='button'
                variant='outline'
                size='sm'
                onClick={handleEditClick}
                className='h-8 gap-1.5 rounded-lg border-line bg-cats-white px-3 text-xs text-ink shadow-none hover:bg-surface focus-visible:ring-red-ring'
              >
                <Pencil size={14} strokeWidth={2} />
                Edit
              </Button>
            )} */}
            {canDelete && (
              <Button
                type='button'
                variant='outline'
                size='icon'
                title='Delete'
                onClick={handleDeleteClick}
                className='size-8 rounded-lg border-line bg-cats-white text-ink-3 shadow-none hover:border-danger/30 hover:bg-cats-white hover:text-danger focus-visible:ring-danger-ring'
              >
                <Trash2 size={14} strokeWidth={2} />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
