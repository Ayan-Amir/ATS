import type { JSX } from 'react';

import type { JobDetailAssessmentCardProps } from '#/types/hm/jobDetail.types';

export function JobDetailAssessmentCard({ description, url, instructions }: JobDetailAssessmentCardProps): JSX.Element {
  return (
    <div className='mb-4 rounded-card border border-line bg-cats-white p-5 shadow-sh-1'>
      <p className='mb-2.5 text-sm font-semibold text-ink'>Assessment</p>
      {description ? (
        <p className='text-[14px] leading-relaxed text-ink-2'>{description}</p>
      ) : (
        <p className='text-sm text-ink-3'>No description provided.</p>
      )}
      <div className='mt-3 flex flex-col gap-2'>
        {url ? (
          <p className='text-xs text-ink-3'>
            URL:{' '}
            <a href={url} target='_blank' rel='noreferrer' className='text-red hover:text-red-press'>
              {url}
            </a>
          </p>
        ) : null}
        {instructions && (
          <p className='text-xs text-ink-3'>
            Instructions: <span className='text-ink'>{instructions}</span>
          </p>
        )}
      </div>
    </div>
  );
}
