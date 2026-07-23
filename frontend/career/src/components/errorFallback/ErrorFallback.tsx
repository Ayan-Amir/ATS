import type { FallbackProps } from 'react-error-boundary';

import { Button } from '#/components/ui/Button';

const ErrorFallback = ({ error, resetErrorBoundary }: FallbackProps) => {
  const message = error instanceof Error ? error.message : String(error);
  return (
    <div className='flex min-h-screen flex-col items-center justify-center bg-gray-100'>
      <div className='w-full max-w-md rounded-lg bg-cats-white p-8 shadow-sh-1'>
        <h2 className='mb-4 text-2xl font-bold text-red-600'>Something went wrong!</h2>
        <div className='mb-4 text-gray-600'>
          <pre className='overflow-auto rounded bg-gray-100 p-2 text-sm'>{message}</pre>
        </div>
        <Button type='button' className='w-full' onClick={resetErrorBoundary}>
          Try again
        </Button>
      </div>
    </div>
  );
};

export default ErrorFallback;
