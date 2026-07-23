import type { StaffLoginEyebrowProps } from '#/types/auth/staffLoginEyebrow.types';

export function StaffLoginEyebrow({ children }: StaffLoginEyebrowProps) {
  return (
    <span className='inline-block font-sans text-xs font-medium tracking-[0.08em] uppercase text-ink-3'>
      {children}
    </span>
  );
}
