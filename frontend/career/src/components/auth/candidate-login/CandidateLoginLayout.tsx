import { CandidateLoginBrandPanel } from '#/components/auth/candidate-login/CandidateLoginBrandPanel';
import { CandidateLoginSignInPanel } from '#/components/auth/candidate-login/CandidateLoginSignInPanel';

export function CandidateLoginLayout() {
  return (
    <main className='grid grid-cols-1 md:grid-cols-[1.05fr_1fr] min-h-screen max-md:grid-cols-1'>
      <CandidateLoginBrandPanel />
      <CandidateLoginSignInPanel />
    </main>
  );
}
