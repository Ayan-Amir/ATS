import { StaffLoginBrandPanel } from '#/components/auth/staff-login/StaffLoginBrandPanel';
import { StaffLoginSignInPanel } from '#/components/auth/staff-login/StaffLoginSignInPanel';

export function StaffLoginLayout() {
  return (
    <main className='grid min-h-screen grid-cols-1 font-sans text-ink antialiased min-[861px]:grid-cols-[1.05fr_1fr]'>
      <StaffLoginBrandPanel />
      <StaffLoginSignInPanel />
    </main>
  );
}
