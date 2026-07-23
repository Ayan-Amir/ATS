import Link from 'next/link';

import { ROUTES } from '#/constants';

export function CogentCareersWordmark() {
  return (
    <Link href={ROUTES.CAREER} className='font-sans text-xl font-semibold tracking-tight text-ink no-underline'>
      cogent<span className='text-red'>.</span>
      <span className='ml-2 border-l border-line pl-2.5 font-sans text-xs font-medium tracking-[0.08em] uppercase text-ink-3'>
        Careers
      </span>
    </Link>
  );
}
