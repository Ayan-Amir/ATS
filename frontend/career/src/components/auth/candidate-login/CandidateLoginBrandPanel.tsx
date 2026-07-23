import { Check } from 'lucide-react';

import { CandidateLoginProductPreview } from '#/components/auth/candidate-login/CandidateLoginProductPreview';
import { CogentCareersWordmark } from '#/components/auth/candidate-login/CogentCareersWordmark';

export function CandidateLoginBrandPanel() {
  return (
    <section
      className='relative overflow-hidden flex flex-col gap-7 p-11 md:px-12 md:py-11 bg-[color-mix(in_srgb,var(--red)_4.5%,var(--white))] before:content-[""] before:absolute before:w-[480px] before:h-[480px] before:right-[-170px] before:bottom-[-200px] before:rounded-full before:bg-[radial-gradient(circle_at_center,color-mix(in_srgb,var(--red)_8%,var(--white))_0%,transparent_70%)] before:pointer-events-none max-md:px-6 max-md:py-8 max-md:before:w-80 max-md:before:h-80 max-md:before:right-[-120px] max-md:before:bottom-[-150px]'
      aria-label='About the candidate portal'
    >
      <div className='relative z-10'>
        <CogentCareersWordmark />
      </div>

      <div className='relative z-10 flex-1 flex flex-col justify-center gap-7 min-h-0'>
        <div className='max-w-[600px] self-center text-center'>
          <span className='eyebrow'>Candidate Portal</span>
          <p className='my-2.5 mt-2.5 mb-3 font-sans font-semibold text-[clamp(24px,2.5vw,30px)] leading-tight tracking-tight text-ink max-w-none min-[1060px]:whitespace-nowrap'>
            Your application, all in one <span className='text-red'>place.</span>
          </p>
          <p className='mx-auto max-w-[42ch] text-sm text-ink-2 leading-relaxed'>
            Check your status, respond to requests, and see offers as they happen.
          </p>
        </div>

        <CandidateLoginProductPreview />
      </div>

      <p className='relative z-10 flex items-center justify-center gap-2 text-sm text-ink-3'>
        <Check className='size-4 stroke-ink-4 stroke-[1.5] fill-none shrink-0' aria-hidden />
        One sign-in for every role you have applied to.
      </p>
    </section>
  );
}
