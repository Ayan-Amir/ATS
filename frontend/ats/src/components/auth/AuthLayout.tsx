import type { AuthLayoutProps } from '#/types/auth/authLayout.types';

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className='flex min-h-screen items-center justify-center bg-surface px-4 py-8 font-sans text-ink antialiased'>
      {children}
    </div>
  );
}
