import type { JSX } from 'react';

const Unauthorized = (): JSX.Element => {
  return (
    <div className='flex min-h-[40vh] flex-col items-center justify-center gap-2 p-6'>
      <h1 className='text-xl font-semibold'>Unauthorized</h1>
      <p className='text-muted-foreground'>You need to sign in to view this page.</p>
    </div>
  );
};

export default Unauthorized;
