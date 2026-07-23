import type { JSX } from 'react';

import { Skeleton } from '#/components/ui/Skeleton';

export function JobDetailSkeleton(): JSX.Element {
  return (
    <div className='flex flex-col gap-4' aria-busy>
      <Skeleton className='h-5 w-40' />
      <Skeleton className='h-48 w-full rounded-card' />
      <Skeleton className='h-24 w-full rounded-card' />
      <Skeleton className='h-20 w-full rounded-card' />
    </div>
  );
}
