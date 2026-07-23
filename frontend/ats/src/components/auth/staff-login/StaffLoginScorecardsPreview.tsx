import { StaffLoginPreviewBadge } from '#/components/auth/staff-login/StaffLoginPreviewBadge';
import { StaffLoginPreviewRatingDots } from '#/components/auth/staff-login/StaffLoginPreviewRatingDots';

export function StaffLoginScorecardsPreview() {
  return (
    <div>
      <div className='mb-3 flex items-center justify-between'>
        <span className='text-xs font-medium text-ink'>Interview scorecard</span>
        <StaffLoginPreviewBadge variant='neutral'>Round 2</StaffLoginPreviewBadge>
      </div>
      <div className='flex items-center justify-between gap-2.5 py-1.5'>
        <span className='text-xs text-ink-2'>Technical depth</span>
        <StaffLoginPreviewRatingDots filled={4} />
      </div>
      <div className='flex items-center justify-between gap-2.5 py-1.5'>
        <span className='text-xs text-ink-2'>Communication</span>
        <StaffLoginPreviewRatingDots filled={5} />
      </div>
      <div className='flex items-center justify-between gap-2.5 py-1.5'>
        <span className='text-xs text-ink-2'>Problem solving</span>
        <StaffLoginPreviewRatingDots filled={3} />
      </div>
      <div className='mt-2 flex items-center justify-between border-t border-line-2 pt-3'>
        <span className='font-sans text-[10px] uppercase tracking-[0.05em] text-ink-3'>Weighted score</span>
        <span>
          <span className='text-2xl font-semibold tracking-tight text-red'>4.2</span>
          <span className='ml-0.5 font-sans text-xs text-ink-4'>/5</span>
        </span>
      </div>
      <div className='mt-3 flex gap-1.5'>
        <span className='inline-flex h-6 items-center rounded-pill border border-success-line bg-success-tint px-2.5 font-sans text-[10px] tracking-wide text-success'>
          Advance
        </span>
        <span className='inline-flex h-6 items-center rounded-pill border border-line bg-cats-white px-2.5 font-sans text-[10px] tracking-wide text-ink-4'>
          Hold
        </span>
        <span className='inline-flex h-6 items-center rounded-pill border border-line bg-cats-white px-2.5 font-sans text-[10px] tracking-wide text-ink-4'>
          Reject
        </span>
      </div>
    </div>
  );
}
