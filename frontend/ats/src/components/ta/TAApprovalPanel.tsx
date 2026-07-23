import type { ChangeEvent, JSX } from 'react';

import { Button } from '#/components/ui/Button';
import { Input } from '#/components/ui/Input';
import { Textarea } from '#/components/ui/Textarea';
import { TA_APPROVAL_FIELD_ID, TA_REVIEW_REVISION_MAX_LENGTH, TA_REVIEW_STRATEGY_MAX_LENGTH } from '#/constants';
import type { TAApprovalPanelProps } from '#/types/ta/taApprovalPanel.types';
import { cn } from '#/utils';

export function TAApprovalPanel({
  recruiterOptions,
  salaryMin,
  salaryMax,
  strategy,
  revisionComment,
  errors,
  approving,
  requestingRevision,
  onSelectRecruiter,
  onSalaryMinChange,
  onSalaryMaxChange,
  onStrategyChange,
  onRevisionCommentChange,
  onApprove,
  onRequestRevision,
}: TAApprovalPanelProps): JSX.Element {
  const handleSalaryMinChange = (e: ChangeEvent<HTMLInputElement>) => onSalaryMinChange(e.target.value);

  const handleSalaryMaxChange = (e: ChangeEvent<HTMLInputElement>) => onSalaryMaxChange(e.target.value);

  const handleStrategyChange = (e: ChangeEvent<HTMLTextAreaElement>) => onStrategyChange(e.target.value);

  const handleRevisionCommentChange = (e: ChangeEvent<HTMLTextAreaElement>) => onRevisionCommentChange(e.target.value);

  return (
    <div className='mt-4 rounded-xl border border-line bg-surface-2 p-4'>
      <p className='mb-2.5 text-sm font-semibold text-ink'>Review this request</p>

      <p className='label mb-1.5 text-[14px]'>
        Assign recruiter<span className='ml-0.5 text-red'>*</span>
      </p>
      <div className='mb-1 flex flex-wrap gap-2'>
        {recruiterOptions.length === 0 && <span className='text-xs text-ink-4'>No recruiters available.</span>}
        {recruiterOptions.map(option => {
          const handleRecruiterClick = () => onSelectRecruiter(option.id);
          return (
            <Button
              key={option.id}
              type='button'
              variant='outline'
              size='sm'
              onClick={handleRecruiterClick}
              className={cn(
                'h-8 rounded-lg px-3.5 text-xs shadow-none focus-visible:ring-red-ring',
                option.selected
                  ? 'border-red/30 bg-red-tint text-red hover:bg-red-tint'
                  : 'border-line bg-cats-white text-ink-2 hover:bg-surface'
              )}
            >
              {option.name}
            </Button>
          );
        })}
      </div>
      {errors.recruiter && <p className='mb-2 text-xs text-danger'>{errors.recruiter}</p>}

      <label htmlFor={TA_APPROVAL_FIELD_ID.SALARY_MIN} className='label mb-1.5 mt-3.5 block text-[14px]'>
        Salary budget band<span className='ml-0.5 text-red'>*</span>
      </label>
      <div className='flex items-center gap-2'>
        <span className='text-xs text-ink-4'>PKR</span>
        <Input
          id={TA_APPROVAL_FIELD_ID.SALARY_MIN}
          value={salaryMin}
          onChange={handleSalaryMinChange}
          inputMode='numeric'
          placeholder='Min'
          className={cn('w-[132px]', errors.salary && 'border-danger')}
        />
        <span className='text-xs text-ink-4'>–</span>
        <Input
          id={TA_APPROVAL_FIELD_ID.SALARY_MAX}
          value={salaryMax}
          onChange={handleSalaryMaxChange}
          inputMode='numeric'
          placeholder='Max'
          className={cn('w-[132px]', errors.salary && 'border-danger')}
        />
        <span className='text-xs text-ink-4'>/month</span>
      </div>
      {errors.salary && <p className='mt-1 text-xs text-danger'>{errors.salary}</p>}

      <label htmlFor={TA_APPROVAL_FIELD_ID.STRATEGY} className='label mb-1.5 mt-3.5 block text-[14px]'>
        Recruitment strategy<span className='ml-0.5 text-red'>*</span>
      </label>
      <Textarea
        id={TA_APPROVAL_FIELD_ID.STRATEGY}
        value={strategy}
        onChange={handleStrategyChange}
        maxLength={TA_REVIEW_STRATEGY_MAX_LENGTH}
        placeholder='Sourcing channels, target companies, notes for the recruiter…'
        aria-invalid={Boolean(errors?.strategy)}
        className='min-h-16'
      />
      <div className='mt-1 flex items-start justify-between gap-2'>
        {errors?.strategy ? <p className='text-xs text-danger'>{errors?.strategy}</p> : <span />}
        <p className='shrink-0 text-xs text-ink-4'>
          {strategy.length}/{TA_REVIEW_STRATEGY_MAX_LENGTH}
        </p>
      </div>

      <Button
        type='button'
        onClick={onApprove}
        disabled={approving}
        className='mt-3.5 h-[34px] border-success-line bg-success-tint px-4 text-xs font-medium text-success shadow-none hover:bg-success-tint/80 focus-visible:ring-red-ring'
      >
        {approving ? 'Approving…' : 'Approve & assign'}
      </Button>

      <div className='my-3.5 h-px bg-line' />

      <label htmlFor={TA_APPROVAL_FIELD_ID.REVISION_COMMENT} className='label mb-1.5 block text-[14px]'>
        Or request a revision
      </label>
      <Textarea
        id={TA_APPROVAL_FIELD_ID.REVISION_COMMENT}
        value={revisionComment}
        onChange={handleRevisionCommentChange}
        maxLength={TA_REVIEW_REVISION_MAX_LENGTH}
        placeholder='What should the hiring manager change?'
        aria-invalid={Boolean(errors.revision)}
        className='min-h-16'
      />
      <div className='mt-1 flex items-start justify-between gap-2'>
        {errors.revision ? <p className='text-xs text-danger'>{errors.revision}</p> : <span />}
        <p className='shrink-0 text-xs text-ink-4'>
          {revisionComment.length}/{TA_REVIEW_REVISION_MAX_LENGTH}
        </p>
      </div>
      <Button
        type='button'
        variant='outline'
        onClick={onRequestRevision}
        disabled={requestingRevision}
        className='mt-2.5 h-[34px] border-line bg-cats-white px-4 text-xs font-medium text-ink-2 shadow-none hover:bg-surface focus-visible:ring-red-ring'
      >
        {requestingRevision ? 'Sending…' : 'Request revision'}
      </Button>
    </div>
  );
}
