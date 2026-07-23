import { AcceptInvitationPanel } from '#/components/auth/accept-invitation/AcceptInvitationPanel';
import { StaffLoginBrandPanel } from '#/components/auth/staff-login/StaffLoginBrandPanel';

export function AcceptInvitationLayout() {
  return (
    <main className='grid min-h-screen grid-cols-1 font-sans text-ink antialiased min-[861px]:grid-cols-[1.05fr_1fr]'>
      <StaffLoginBrandPanel />
      <AcceptInvitationPanel />
    </main>
  );
}
