'use client';

import { CareerJobCard } from '#/components/careers/CareerJobCard';
import { useJobPostingsQuery } from '#/data/jobs/queries/getJobPostings';

export function CareersOpenRoles() {
  const { data: postings = [], isPending, isError } = useJobPostingsQuery();

  return (
    <section className='px-6 pb-24 pt-2' id='roles'>
      <div className='mb-5 flex items-baseline justify-between gap-4'>
        <h2 className='h2 m-0'>Open roles</h2>
        {!isPending && !isError && (
          <span className='mono text-ink-3'>
            {postings.length === 0 ? '0 open · updated weekly' : `${postings.length} open · updated weekly`}
          </span>
        )}
      </div>

      {isPending && <p className='text-sm text-ink-3'>Loading open roles…</p>}

      {isError && <p className='text-sm text-red'>Could not load open roles. Try again in a moment.</p>}

      {!isPending && !isError && postings.length === 0 && (
        <p className='text-sm text-ink-3'>No open roles right now. Check back soon.</p>
      )}

      {!isPending && !isError && postings.length > 0 && (
        <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
          {postings.map(posting => (
            <CareerJobCard key={posting.id} posting={posting} />
          ))}
        </div>
      )}
    </section>
  );
}
