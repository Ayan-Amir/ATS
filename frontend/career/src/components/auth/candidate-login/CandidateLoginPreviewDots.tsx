import { CandidateLoginPreviewDot } from '#/components/auth/candidate-login/CandidateLoginPreviewDot';
import type { CandidateLoginPreviewDotsProps } from '#/types/auth/candidateLoginPreviewDots.types';

export function CandidateLoginPreviewDots({ activeIndex, count, onSelect, onKeyDown }: CandidateLoginPreviewDotsProps) {
  return (
    <div className='flex justify-center gap-2 mt-3.5' role='group' aria-label='Choose a preview' onKeyDown={onKeyDown}>
      {Array.from({ length: count }, (_, index) => (
        <CandidateLoginPreviewDot key={index} index={index} isActive={index === activeIndex} onSelect={onSelect} />
      ))}
    </div>
  );
}
