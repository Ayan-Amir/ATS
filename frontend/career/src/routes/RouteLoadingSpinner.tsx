'use client';

export function RouteLoadingSpinner() {
  return (
    <div
      className='flex h-screen items-center justify-center'
      role='status'
      aria-live='polite'
      aria-busy='true'
    >
      <div
        className='h-12 w-12 animate-spin rounded-full border-b-2 border-t-2 border-primary'
        aria-hidden='true'
      />
    </div>
  );
}
