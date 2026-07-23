import type { FallbackProps } from 'react-error-boundary';

import { Button } from '#/components/ui/Button';

const ErrorFallback = ({ error, resetErrorBoundary }: FallbackProps) => {
  //replace with your own error Fallback Ui
  return (
    <div className='flex flex-col items-center justify-center min-h-screen bg-gray-100'>
      <div className='w-full max-w-md rounded-lg bg-cats-white p-8 shadow-sh-1'>
        <h2 className='text-2xl font-bold text-red-600 mb-4'>Something went wrong!</h2>
        <div className='text-gray-600 mb-4'>
          <pre className='text-sm overflow-auto p-2 bg-gray-100 rounded'>{error.message}</pre>
        </div>
        <Button type='button' className='w-full' onClick={resetErrorBoundary}>
          Try again
        </Button>
      </div>
    </div>
  );
};

export default ErrorFallback;
