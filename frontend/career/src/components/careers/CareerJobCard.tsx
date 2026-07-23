'use client';

import Link from 'next/link';

import { Button } from '#/components/ui/Button';
import type { CareerJobCardProps } from '#/types/careers/careerJobCard.types';
import { formatPostedDate, jobCardDisplayTitle } from '#/utils/helperFunctions';

export function CareerJobCard({ posting, applyHref }: CareerJobCardProps) {
  const title = jobCardDisplayTitle(posting.jobCard);
  const openingsCount = Math.max(0, posting.numberOfOpenings - posting.openingsFilled);
  const openingsLabel = openingsCount === 1 ? '1 opening' : `${openingsCount} openings`;

  return (
    <article className='card flex flex-col gap-4 transition-[border-color,box-shadow] duration-200 ease-[var(--ease)] hover:border-[color-mix(in_srgb,var(--ink-4)_40%,var(--line))] hover:shadow-sh-2'>
      <div className='flex items-start justify-between gap-3'>
        <div>
          <h3 className='h3 m-0 text-base'>{title}</h3>
          <div className='mono mt-2 text-xs tracking-wide text-ink-3'>{openingsLabel}</div>
        </div>
        {posting.assessmentRequired && <span className='badge badge-info shrink-0'>Assessment</span>}
      </div>
      <div className='mt-1 flex items-center justify-between gap-3 border-t border-line-2 pt-4'>
        <span className='mono text-xs tracking-wide text-ink-4'>Posted {formatPostedDate(posting.created)}</span>
        {applyHref ? (
          <Link href={applyHref} className='btn btn-sm btn-secondary'>
            Apply
          </Link>
        ) : (
          <Button type='button' variant='secondary' size='sm' disabled>
            Apply
          </Button>
        )}
      </div>
    </article>
  );
}
