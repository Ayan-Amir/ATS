import { type ChangeEvent, type JSX, useRef, useState } from 'react';

import { ImageIcon, X } from 'lucide-react';

import { Button } from '#/components/ui/Button';
import { Input } from '#/components/ui/Input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '#/components/ui/select';
import {
  CONFIRMATION_EMAIL_OPTIONS,
  HIRING_WORKFLOW_OPTIONS,
  KEYBOARD_KEY,
  POSTING_VISIBILITY_OPTIONS,
  QUESTION_REQUIREMENT,
} from '#/constants';
import type { JobPostingSectionProps } from '#/types/hm/jobCreateWizard.types';
import type { ConfirmationEmail, HiringWorkflow, PostingVisibility } from '#/types/jobs/jobRequest.types';
import { cn } from '#/utils';

export function JobPostingSection({
  state,
  coverFileName,
  coverUploading,
  onReferralRewardChange,
  onPostingVisibilityChange,
  onHiringWorkflowChange,
  onConfirmationEmailChange,
  onDisplayPriorityChange,
  onCoverFileChange,
  onQuestionRequirementChange,
  onAddCustomQuestion,
  onRemoveQuestion,
}: JobPostingSectionProps): JSX.Element {
  const coverInputRef = useRef<HTMLInputElement>(null);
  const [customQuestion, setCustomQuestion] = useState('');

  const handleVisibility = (visibility: PostingVisibility) => onPostingVisibilityChange(visibility);

  const handlePriorityChange = (e: ChangeEvent<HTMLInputElement>) =>
    onDisplayPriorityChange(Number.parseInt(e.target.value, 10));

  const handleCoverPick = () => coverInputRef.current?.click();

  const handleCoverChange = (e: ChangeEvent<HTMLInputElement>) => onCoverFileChange(e.target.files?.[0] ?? null);

  const handleAddCustom = () => {
    onAddCustomQuestion(customQuestion);
    setCustomQuestion('');
  };

  const handleCustomKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === KEYBOARD_KEY.ENTER) {
      e.preventDefault();
      handleAddCustom();
    }
  };

  return (
    <div className='flex flex-col gap-6'>
      <div>
        <h2 className='mb-4 text-base font-semibold text-ink'>Job Posting</h2>

        <div className='grid grid-cols-2 gap-4'>
          <div>
            <p className='mb-2 text-xs font-medium text-ink-2'>Job Posting Visibility</p>
            <div className='flex gap-2'>
              {POSTING_VISIBILITY_OPTIONS.map(option => {
                const isSelected = state.postingVisibility === option.value;
                return (
                  <Button
                    key={option.value}
                    type='button'
                    variant='outline'
                    onClick={() => handleVisibility(option.value)}
                    aria-pressed={isSelected}
                    className={cn(
                      'h-10 flex-1 shadow-none focus-visible:ring-red-ring',
                      isSelected
                        ? 'border-sidebar-bg bg-sidebar-bg text-cats-white hover:bg-sidebar-bg'
                        : 'border-line bg-cats-white text-ink-2 hover:bg-surface'
                    )}
                  >
                    {option.label}
                  </Button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor='hiring-workflow' className='mb-2 block text-xs font-medium text-ink-2'>
              Workflow
            </label>
            <Select
              value={state.hiringWorkflow}
              onValueChange={value => onHiringWorkflowChange(value as HiringWorkflow)}
            >
              <SelectTrigger id='hiring-workflow' className='h-10 w-full'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {HIRING_WORKFLOW_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label htmlFor='display-priority' className='mb-2 block text-xs font-medium text-ink-2'>
              Job Display Priority
            </label>
            <Input
              id='display-priority'
              type='number'
              min={1}
              value={state.displayPriority}
              onChange={handlePriorityChange}
              className='h-10'
            />
          </div>

          <div>
            <label htmlFor='confirmation-email' className='mb-2 block text-xs font-medium text-ink-2'>
              Confirmation Email
            </label>
            <Select
              value={state.confirmationEmail}
              onValueChange={value => onConfirmationEmailChange(value as ConfirmationEmail)}
            >
              <SelectTrigger id='confirmation-email' className='h-10 w-full'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CONFIRMATION_EMAIL_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className='mt-4'>
          <p className='mb-2 text-xs font-medium text-ink-2'>Upload Cover</p>
          <button
            type='button'
            onClick={handleCoverPick}
            disabled={coverUploading}
            className='flex w-full flex-col items-center justify-center gap-2 rounded-[10px] border border-dashed border-line py-10 text-ink-4 transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-60'
          >
            <ImageIcon size={28} strokeWidth={1.4} />
            <span className='text-sm'>
              {coverUploading ? 'Uploading…' : (coverFileName ?? 'Drop a job cover image')}
            </span>
          </button>
          <input
            ref={coverInputRef}
            type='file'
            accept='image/png,image/jpeg,image/webp'
            onChange={handleCoverChange}
            disabled={coverUploading}
            className='hidden'
            aria-label='Upload cover image'
          />
        </div>
      </div>

      <div className='rounded-[10px] border border-line-2 bg-surface-2 p-4'>
        <p className='mb-3 font-sans text-xs font-semibold uppercase tracking-[0.06em] text-ink-4'>
          Application Question Bank
        </p>
        <div className='flex items-center border-b border-line-2 pb-2'>
          <span className='flex-1 text-xs font-medium text-ink-3'>Question</span>
          <span className='w-20 text-center text-xs font-medium text-ink-3'>Optional</span>
          <span className='w-20 text-center text-xs font-medium text-ink-3'>Mandatory</span>
          <span className='w-8' />
        </div>

        {state.applicationQuestions.length === 0 ? (
          <p className='py-6 text-center text-sm text-ink-4'>No questions added yet.</p>
        ) : (
          state.applicationQuestions.map((question, index) => (
            <div
              key={`${question.label}-${index}`}
              className='flex items-center border-b border-line-2 py-3 last:border-b-0'
            >
              <span className='flex-1 text-sm text-ink'>{question.label}</span>
              <div className='flex w-20 justify-center'>
                <input
                  type='checkbox'
                  checked={question.requirement === QUESTION_REQUIREMENT.OPTIONAL}
                  onChange={() => onQuestionRequirementChange(index, QUESTION_REQUIREMENT.OPTIONAL)}
                  aria-label={`Mark ${question.label} optional`}
                  className='size-4 rounded border-line accent-primary'
                />
              </div>
              <div className='flex w-20 justify-center'>
                <input
                  type='checkbox'
                  checked={question.requirement === QUESTION_REQUIREMENT.MANDATORY}
                  onChange={() => onQuestionRequirementChange(index, QUESTION_REQUIREMENT.MANDATORY)}
                  aria-label={`Mark ${question.label} mandatory`}
                  className='size-4 rounded border-line accent-primary'
                />
              </div>
              <div className='flex w-8 justify-center'>
                <button
                  type='button'
                  onClick={() => onRemoveQuestion(index)}
                  aria-label={`Remove ${question.label}`}
                  className='flex size-6 items-center justify-center rounded-md text-ink-4 hover:bg-surface hover:text-danger'
                >
                  <X size={14} strokeWidth={1.8} />
                </button>
              </div>
            </div>
          ))
        )}

        <div className='mt-3 flex items-center gap-3'>
          <Input
            value={customQuestion}
            onChange={e => setCustomQuestion(e.target.value)}
            onKeyDown={handleCustomKeyDown}
            placeholder='Add a custom question…'
            aria-label='Add a custom question'
            className='h-10'
          />
          <Button
            type='button'
            onClick={handleAddCustom}
            className='h-10 flex-none bg-sidebar-bg px-4 text-sm font-medium text-cats-white hover:bg-sidebar-bg'
          >
            + Add Question
          </Button>
        </div>
      </div>

      <div className='rounded-[10px] border border-line-2 bg-surface-2 p-4'>
        <p className='mb-3 font-sans text-xs font-semibold uppercase tracking-[0.06em] text-ink-4'>Referral Reward</p>
        <div className='flex gap-2'>
          {[
            { value: true, label: 'Yes' },
            { value: false, label: 'No' },
          ].map(option => {
            const isSelected = state.referralRewardEnabled === option.value;
            return (
              <Button
                key={option.label}
                type='button'
                variant='outline'
                onClick={() => onReferralRewardChange(option.value)}
                aria-pressed={isSelected}
                className={cn(
                  'h-10 w-20 shadow-none focus-visible:ring-red-ring',
                  isSelected
                    ? 'border-sidebar-bg bg-sidebar-bg text-cats-white hover:bg-sidebar-bg'
                    : 'border-line bg-cats-white text-ink-2 hover:bg-surface'
                )}
              >
                {option.label}
              </Button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
