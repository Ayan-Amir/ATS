import { type ChangeEvent, type JSX } from 'react';

import { JobCreateEmploymentTypeOption } from '#/components/hm/job-create/JobCreateEmploymentTypeOption';
import { JobCreateRevisionBanner } from '#/components/hm/job-create/JobCreateRevisionBanner';
import { JobCreateUrgencyOption } from '#/components/hm/job-create/JobCreateUrgencyOption';
import { JobPostingSection } from '#/components/hm/job-create/JobPostingSection';
import { Button } from '#/components/ui/Button';
import { Input } from '#/components/ui/Input';
import { RichTextEditor } from '#/components/ui/RichTextEditor';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '#/components/ui/select';
import { Textarea } from '#/components/ui/Textarea';
import {
  DEPARTMENT_OPTIONS,
  EMPLOYMENT_TYPE_OPTIONS,
  JOB_CREATE_OPENINGS_MAX,
  JOB_CREATE_URGENCY_OPTIONS,
  REASON_FOR_HIRING_OPTIONS,
  TA_APPROVAL_FIELD_ID,
  TA_REVIEW_STRATEGY_MAX_LENGTH,
} from '#/constants';
import type { JobRequestFormProps } from '#/types/hm/jobCreateWizard.types';
import type { EmploymentType, ReasonForHiring } from '#/types/jobs/jobRequest.types';
import { cn } from '#/utils';

export function JobRequestForm({
  draftId,
  state,
  errors,
  submitting,
  showRevisionBanner,
  revisionComment,
  canManageBudget,
  canManageRecruiter,
  showPostingSections,
  coverFileName,
  coverUploading,
  directApprove,
  recruiterOptions,
  onTitleChange,
  onDescriptionChange,
  onDepartmentChange,
  onEmploymentTypeChange,
  onReasonForHiringChange,
  onYearsOfExperienceChange,
  onOpeningsChange,
  onUrgencyChange,
  onBudgetMinChange,
  onBudgetMaxChange,
  onRecruiterChange,
  onRecruitmentStrategyChange,
  onReferralRewardChange,
  onPostingVisibilityChange,
  onHiringWorkflowChange,
  onConfirmationEmailChange,
  onDisplayPriorityChange,
  onCoverFileChange,
  onQuestionRequirementChange,
  onAddCustomQuestion,
  onRemoveQuestion,
  onCancel,
  onSaveDraft,
  onSubmit,
}: JobRequestFormProps): JSX.Element {
  const heading = draftId ? 'Edit request' : 'Create job request';

  const handleTitleChange = (e: ChangeEvent<HTMLInputElement>) => onTitleChange(e.target.value);

  const handleDepartmentChange = (next: string) => onDepartmentChange(next);

  const handleYearsOfExperienceChange = (e: ChangeEvent<HTMLInputElement>) => onYearsOfExperienceChange(e.target.value);

  const handleOpeningsChange = (e: ChangeEvent<HTMLInputElement>) => {
    const parsed = Number.parseInt(e.target.value, 10);
    onOpeningsChange(parsed);
  };

  const handleBudgetMinChange = (e: ChangeEvent<HTMLInputElement>) => {
    const parsed = Number.parseInt(e.target.value, 10);
    onBudgetMinChange(Number.isNaN(parsed) ? null : parsed);
  };

  const handleBudgetMaxChange = (e: ChangeEvent<HTMLInputElement>) => {
    const parsed = Number.parseInt(e.target.value, 10);
    onBudgetMaxChange(Number.isNaN(parsed) ? null : parsed);
  };

  const handleReasonForHiringChange = (next: string) => onReasonForHiringChange(next as ReasonForHiring);

  const handleRecruitmentStrategyChange = (e: ChangeEvent<HTMLTextAreaElement>) =>
    onRecruitmentStrategyChange(e.target.value);

  const handleSaveDraftClick = () => onSaveDraft();

  const handleSubmitClick = () => onSubmit();

  return (
    <div className='rounded-card-lg border border-line bg-cats-white shadow-sh-1 overflow-hidden'>
      <div className='border-b border-line px-7 py-5'>
        <h1 className='text-[16px] font-semibold tracking-[-0.015em] text-ink'>{heading}</h1>
        <p className='mt-0.5 text-sm text-ink-3'>Fill in the role details directly.</p>
      </div>

      <div className='flex flex-col gap-5 px-7 py-6'>
        {showRevisionBanner && <JobCreateRevisionBanner comment={revisionComment} />}

        <div className='grid grid-cols-2 gap-4'>
          <div>
            <label htmlFor='job-title' className='mb-2 block text-xs font-medium text-ink-2'>
              Job title <span className='text-red'>*</span>
            </label>
            <Input
              id='job-title'
              value={state.title}
              onChange={handleTitleChange}
              placeholder='e.g. Senior Backend Engineer'
              aria-invalid={Boolean(errors.title)}
              className='h-10'
            />
            {errors.title && <p className='mt-2 text-xs text-danger'>{errors.title}</p>}
          </div>

          <div>
            <label htmlFor='job-department' className='mb-2 block text-xs font-medium text-ink-2'>
              Department <span className='text-red'>*</span>
            </label>
            <Select value={state.department} onValueChange={handleDepartmentChange}>
              <SelectTrigger id='job-department' aria-invalid={Boolean(errors.department)} className='h-10 w-full'>
                <SelectValue placeholder='Select Department' />
              </SelectTrigger>
              <SelectContent>
                {DEPARTMENT_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.department && <p className='mt-2 text-xs text-danger'>{errors.department}</p>}
          </div>
        </div>

        <div>
          <p className='mb-2 text-xs font-medium text-ink-2'>
            Employment type <span className='text-red'>*</span>
          </p>
          <div className='flex gap-2'>
            {EMPLOYMENT_TYPE_OPTIONS.map(option => (
              <JobCreateEmploymentTypeOption
                key={option.value}
                option={option as { value: EmploymentType; label: string }}
                selected={state.employmentType}
                onSelect={onEmploymentTypeChange}
              />
            ))}
          </div>
        </div>

        <div>
          <label htmlFor='reason-for-hiring' className='mb-2 block text-xs font-medium text-ink-2'>
            Reason for hiring <span className='text-red'>*</span>
          </label>
          <Select value={state.reasonForHiring} onValueChange={handleReasonForHiringChange}>
            <SelectTrigger id='reason-for-hiring' className='h-10 w-full'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {REASON_FOR_HIRING_OPTIONS.map(option => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className='grid grid-cols-2 gap-4'>
          <div>
            <label htmlFor='openings' className='mb-2 block text-xs font-medium text-ink-2'>
              Number of openings <span className='text-red'>*</span>
            </label>
            <Input
              id='openings'
              type='number'
              min={1}
              max={JOB_CREATE_OPENINGS_MAX}
              value={state.numberOfOpenings}
              onChange={handleOpeningsChange}
              aria-invalid={Boolean(errors.openings)}
              className='h-10'
            />
            {errors.openings && <p className='mt-2 text-xs text-danger'>{errors.openings}</p>}
          </div>

          <div>
            <label htmlFor='years-of-experience' className='mb-2 block text-xs font-medium text-ink-2'>
              Years of experience required <span className='text-red'>*</span>
            </label>
            <div className='flex items-center gap-2'>
              <Input
                id='years-of-experience'
                type='number'
                min={0}
                inputMode='numeric'
                value={state.yearsOfExperience}
                onChange={handleYearsOfExperienceChange}
                placeholder='e.g. 3'
                aria-invalid={Boolean(errors.yearsOfExperience)}
                className='h-10'
              />
            </div>
            {errors.yearsOfExperience && <p className='mt-2 text-xs text-danger'>{errors.yearsOfExperience}</p>}
          </div>
        </div>

        <div>
          <p className='mb-2 text-xs font-medium text-ink-2'>
            Urgency level <span className='text-red'>*</span>
          </p>
          <div className='flex gap-2'>
            {JOB_CREATE_URGENCY_OPTIONS.map(option => (
              <JobCreateUrgencyOption
                key={option.value}
                option={option}
                selected={state.urgency}
                onSelect={onUrgencyChange}
              />
            ))}
          </div>
        </div>

        {canManageBudget && (
          <div>
            <div className='grid grid-cols-2 gap-4'>
              <div>
                <label htmlFor='budget-min' className='mb-2 block text-xs font-medium text-ink-2'>
                  Minimum budget
                </label>
                <Input
                  id='budget-min'
                  type='number'
                  min={0}
                  value={state.budgetMin ?? ''}
                  onChange={handleBudgetMinChange}
                  placeholder='e.g. 60000'
                  aria-invalid={Boolean(errors.budget)}
                  className='h-10'
                />
              </div>

              <div>
                <label htmlFor='budget-max' className='mb-2 block text-xs font-medium text-ink-2'>
                  Maximum budget
                </label>
                <Input
                  id='budget-max'
                  type='number'
                  min={0}
                  value={state.budgetMax ?? ''}
                  onChange={handleBudgetMaxChange}
                  placeholder='e.g. 90000'
                  aria-invalid={Boolean(errors.budget)}
                  className='h-10'
                />
              </div>
            </div>
            {errors.budget && <p className='mt-2 text-xs text-danger'>{errors.budget}</p>}
          </div>
        )}

        {canManageRecruiter && (
          <div>
            <p className='mb-2 text-xs font-medium text-ink-2'>
              Assign recruiter <span className='text-red'>*</span>
            </p>
            <div className='mb-1 flex flex-wrap gap-2'>
              {recruiterOptions.length === 0 && <span className='text-xs text-ink-4'>No recruiters available.</span>}
              {recruiterOptions.map(option => {
                const handleRecruiterClick = () => onRecruiterChange(option.id);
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

            <label htmlFor={TA_APPROVAL_FIELD_ID.STRATEGY} className='mb-2 mt-3.5 block text-xs font-medium text-ink-2'>
              Recruitment strategy <span className='text-red'>*</span>
            </label>
            <Textarea
              id={TA_APPROVAL_FIELD_ID.STRATEGY}
              value={state.recruitmentStrategy}
              onChange={handleRecruitmentStrategyChange}
              maxLength={TA_REVIEW_STRATEGY_MAX_LENGTH}
              placeholder='Sourcing channels, target companies, notes for the recruiter…'
              aria-invalid={Boolean(errors.strategy)}
              className='min-h-16'
            />
            <div className='mt-1 flex items-start justify-between gap-2'>
              {errors.strategy ? <p className='text-xs text-danger'>{errors.strategy}</p> : <span />}
              <p className='shrink-0 text-xs text-ink-4'>
                {state.recruitmentStrategy.length}/{TA_REVIEW_STRATEGY_MAX_LENGTH}
              </p>
            </div>
          </div>
        )}

        <div className='rounded-[10px] border border-line-2 bg-surface-2 p-3.5'>
          <p className='mb-2 font-sans text-xs font-semibold uppercase tracking-[0.06em] text-ink-4'>
            Job description & requirements <span className='text-red'>*</span>
          </p>
          <RichTextEditor
            value={state.description}
            onChange={onDescriptionChange}
            placeholder='Responsibilities and requirements…'
            className='bg-cats-white'
          />
          {errors.description && <p className='mt-2 text-xs text-danger'>{errors.description}</p>}
        </div>

        {showPostingSections && (
          <div className='border-t border-line pt-6'>
            <JobPostingSection
              state={state}
              coverFileName={coverFileName}
              coverUploading={coverUploading}
              onReferralRewardChange={onReferralRewardChange}
              onPostingVisibilityChange={onPostingVisibilityChange}
              onHiringWorkflowChange={onHiringWorkflowChange}
              onConfirmationEmailChange={onConfirmationEmailChange}
              onDisplayPriorityChange={onDisplayPriorityChange}
              onCoverFileChange={onCoverFileChange}
              onQuestionRequirementChange={onQuestionRequirementChange}
              onAddCustomQuestion={onAddCustomQuestion}
              onRemoveQuestion={onRemoveQuestion}
            />
          </div>
        )}
      </div>

      <div className='flex items-center justify-between gap-2.5 border-t border-line bg-surface-2 px-7 py-4'>
        <Button
          type='button'
          variant='outline'
          onClick={handleSaveDraftClick}
          disabled={submitting}
          className='h-10 focus-visible:ring-red-ring'
        >
          Save as draft
        </Button>
        <div className='flex gap-2.5'>
          <Button
            type='button'
            variant='ghost'
            onClick={onCancel}
            disabled={submitting}
            className='h-10 text-ink-3 hover:bg-transparent hover:text-ink'
          >
            Cancel
          </Button>
          <Button
            type='button'
            onClick={handleSubmitClick}
            disabled={submitting}
            className='h-10 border-red bg-red text-white hover:bg-red-press focus-visible:ring-red-ring'
          >
            {directApprove
              ? submitting
                ? 'Approving…'
                : 'Approve'
              : submitting
                ? 'Submitting…'
                : 'Submit for Approval'}
          </Button>
        </div>
      </div>
    </div>
  );
}
