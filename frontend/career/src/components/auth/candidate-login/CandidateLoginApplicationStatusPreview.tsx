'use client';

import { Check } from 'lucide-react';

export function CandidateLoginApplicationStatusPreview() {
  return (
    <div className='min-h-[220px] rounded-card-lg border border-line bg-cats-white p-4 shadow-sh-1'>
      <div className='mb-5 flex items-center justify-between'>
        <span className='inline-flex min-w-0 items-center gap-2.5'>
          <span className='avatar avatar-sm av-photo av-2'>MA</span>
          <span className='text-sm font-semibold text-ink'>Product Designer</span>
        </span>
        <span className='badge badge-info badge-xs'>In review</span>
      </div>

      <div className='flex items-start'>
        <div className='relative flex flex-1 flex-col items-center gap-2'>
          <span className='z-10 flex size-5 items-center justify-center rounded-full border-2 border-ink bg-ink text-cats-white'>
            <Check className='size-3 stroke-current stroke-2 fill-none' aria-hidden />
          </span>
          <span className='text-center text-[10px] text-ink-2'>Applied</span>
        </div>
        <div className='relative flex flex-1 flex-col items-center gap-2 before:absolute before:left-[-50%] before:top-2.5 before:z-0 before:h-0.5 before:w-full before:bg-ink before:content-[""]'>
          <span className='z-10 flex size-5 items-center justify-center rounded-full border-2 border-ink bg-ink text-cats-white'>
            <Check className='size-3 stroke-current stroke-2 fill-none' aria-hidden />
          </span>
          <span className='text-center text-[10px] text-ink-2'>Screening</span>
        </div>
        <div className='relative flex flex-1 flex-col items-center gap-2 before:absolute before:left-[-50%] before:top-2.5 before:z-0 before:h-0.5 before:w-full before:bg-ink before:content-[""]'>
          <span className='z-10 flex size-5 items-center justify-center rounded-full border-2 border-red bg-red text-cats-white shadow-[0_0_0_4px_var(--red-ring)]' />
          <span className='text-center text-[10px] font-semibold text-ink'>Interview</span>
        </div>
        <div className='relative flex flex-1 flex-col items-center gap-2 before:absolute before:left-[-50%] before:top-2.5 before:z-0 before:h-0.5 before:w-full before:bg-line before:content-[""]'>
          <span className='z-10 flex size-5 items-center justify-center rounded-full border-2 border-line bg-cats-white text-cats-white' />
          <span className='text-center text-[10px] text-ink-4'>Offer</span>
        </div>
      </div>

      <div className='mt-5 flex items-baseline gap-2 text-xs text-ink-2'>
        <span className='font-sans text-[10px] uppercase tracking-[0.06em] text-ink-4'>Current stage</span>
        Interview, round 2 of 2
      </div>

      <div className='mt-3.5 flex items-center justify-between gap-2.5 border-t border-line-2 pt-3.5'>
        <span className='font-sans text-[10px] uppercase tracking-[0.05em] text-ink-4'>Updated</span>
        <span className='text-xs text-ink-3'>2 days ago</span>
      </div>
    </div>
  );
}
