import { Button } from '#/components/ui/Button';

export function CandidateLoginOfferPreview() {
  return (
    <div className='min-h-[220px] rounded-card-lg border border-line bg-cats-white p-4 shadow-sh-1'>
      <div className='mb-3 flex items-center justify-between'>
        <span className='font-sans text-xs uppercase tracking-[0.06em] text-ink-3'>Offer</span>
        <span className='badge badge-success badge-xs'>Offer issued</span>
      </div>

      <div className='text-base font-semibold tracking-tight text-ink'>Product Designer</div>
      <div className='mt-1 font-sans text-xs text-ink-3'>Full time · Start Aug 4</div>
      <p className='mt-2.5 text-xs leading-normal text-ink-2'>
        Your offer is ready to review. Take your time, then accept or ask a question.
      </p>

      <div className='mt-3.5 flex items-center justify-between gap-2.5 border-t border-line-2 pt-3.5'>
        <span className='font-sans text-[10px] text-ink-3'>Respond by Jun 30</span>
        <Button className='btn btn-sm btn-primary pointer-events-none' type='button' tabIndex={-1} aria-hidden>
          View offer
        </Button>
      </div>
    </div>
  );
}
