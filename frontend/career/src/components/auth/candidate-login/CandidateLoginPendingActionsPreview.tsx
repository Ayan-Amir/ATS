import { Calendar, Upload } from 'lucide-react';

import { Button } from '#/components/ui/Button';

export function CandidateLoginPendingActionsPreview() {
  return (
    <div className='min-h-[220px] rounded-card-lg border border-line bg-cats-white p-4 shadow-sh-1'>
      <div className='mb-1.5 flex items-center justify-between'>
        <span className='font-sans text-xs uppercase tracking-[0.06em] text-ink-3'>Pending actions</span>
        <span className='badge badge-warning badge-xs'>2 to do</span>
      </div>

      <div className='flex items-center gap-2.5 border-t border-line-2 py-3'>
        <span className='inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface'>
          <Upload className='size-4 stroke-ink-3 stroke-[1.5] fill-none' aria-hidden />
        </span>
        <span className='flex min-w-0 flex-1 flex-col gap-px'>
          <span className='truncate text-xs font-medium text-ink'>Upload onboarding documents</span>
          <span className='font-sans text-[10px] text-ink-3'>Requested 2 days ago</span>
        </span>
        <Button className='btn btn-sm btn-primary pointer-events-none' type='button' tabIndex={-1} aria-hidden>
          Upload
        </Button>
      </div>

      <div className='flex items-center gap-2.5 border-t border-line-2 py-3'>
        <span className='inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface'>
          <Calendar className='size-4 stroke-ink-3 stroke-[1.5] fill-none' aria-hidden />
        </span>
        <span className='flex min-w-0 flex-1 flex-col gap-px'>
          <span className='truncate text-xs font-medium text-ink'>Interview scheduled</span>
          <span className='font-sans text-[10px] text-ink-3'>Thu, Jul 2, 10:00</span>
        </span>
        <Button className='btn btn-sm btn-tertiary pointer-events-none' type='button' tabIndex={-1} aria-hidden>
          View
        </Button>
      </div>

      <div className='mt-3.5 flex items-center justify-between gap-2.5 border-t border-line-2 pt-3'>
        <span className='font-sans text-[10px] uppercase tracking-[0.05em] text-ink-4'>Due soon</span>
        <span className='text-xs text-ink-3'>2 this week</span>
      </div>
    </div>
  );
}
