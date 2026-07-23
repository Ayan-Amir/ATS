import type { JSX } from 'react';

import { ExternalLink } from 'lucide-react';

import { Button } from '#/components/ui/Button';
import type { JobDetailPipelineSectionProps } from '#/types/hm/jobDetail.types';

export function JobDetailPipelineSection({
  showPipelineCta,
  pipelineNotBuiltText,
  onOpenPipeline,
}: JobDetailPipelineSectionProps): JSX.Element {
  if (showPipelineCta) {
    return (
      <div className='flex flex-wrap items-center justify-between gap-4 rounded-card border border-line bg-cats-white p-5 shadow-sh-1'>
        <div>
          <div className='text-sm font-semibold text-ink'>Candidate pipeline</div>
          <p className='mt-0.5 text-xs text-ink-3'>Track candidates through each interview stage.</p>
        </div>
        <Button
          type='button'
          disabled={!onOpenPipeline}
          onClick={onOpenPipeline}
          className='h-[38px] gap-2 focus-visible:ring-red-ring'
        >
          Open pipeline board
          <ExternalLink size={15} strokeWidth={1.8} />
        </Button>
      </div>
    );
  }

  if (!pipelineNotBuiltText) return <></>;

  return (
    <div className='rounded-[14px] border border-dashed border-line-2 px-8 py-8 text-center text-[14px] text-ink-4'>
      {pipelineNotBuiltText}
    </div>
  );
}
