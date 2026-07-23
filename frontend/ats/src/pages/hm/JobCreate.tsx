import type { JSX } from 'react';

import { ArrowLeft } from 'lucide-react';

import { JobRequestForm } from '#/components/hm/job-create/JobRequestForm';
import { Button } from '#/components/ui/Button';
import { HM_JOB_REQUEST_LABEL } from '#/constants';
import { useJobCreate } from '#/hooks/hm/useJobCreate';

export default function JobCreate(): JSX.Element {
  const {
    wizardState,
    errors,
    submitting,
    draftId,
    showRevisionBanner,
    revisionComment,
    canManageBudget,
    canManageRecruiter,
    showPostingSections,
    coverFileName,
    coverUploading,
    recruiterOptions,
    directApprove,
    handleTitleChange,
    handleDescriptionChange,
    handleDepartmentChange,
    handleEmploymentTypeChange,
    handleReasonForHiringChange,
    handleYearsOfExperienceChange,
    handleOpeningsChange,
    handleUrgencyChange,
    handleBudgetMinChange,
    handleBudgetMaxChange,
    handleRecruiterChange,
    handleRecruitmentStrategyChange,
    handleReferralRewardChange,
    handlePostingVisibilityChange,
    handleHiringWorkflowChange,
    handleConfirmationEmailChange,
    handleDisplayPriorityChange,
    handleCoverFileChange,
    handleQuestionRequirementChange,
    handleAddCustomQuestion,
    handleRemoveQuestion,
    handleBackToRequests,
    handleSaveDraftClick,
    handleSubmitClick,
  } = useJobCreate();

  return (
    <div className='max-w-[720px]'>
      <Button
        type='button'
        variant='ghost'
        onClick={handleBackToRequests}
        className='mb-4 h-auto gap-1.5 p-0 text-sm text-ink-3 hover:bg-transparent hover:text-ink'
      >
        <ArrowLeft size={16} strokeWidth={2} />
        Back to {HM_JOB_REQUEST_LABEL}
      </Button>

      <JobRequestForm
        draftId={draftId}
        state={wizardState}
        errors={errors}
        submitting={submitting}
        showRevisionBanner={showRevisionBanner}
        revisionComment={revisionComment}
        canManageBudget={canManageBudget}
        canManageRecruiter={canManageRecruiter}
        showPostingSections={showPostingSections}
        coverFileName={coverFileName}
        coverUploading={coverUploading}
        recruiterOptions={recruiterOptions}
        directApprove={directApprove}
        onCancel={handleBackToRequests}
        onTitleChange={handleTitleChange}
        onDescriptionChange={handleDescriptionChange}
        onDepartmentChange={handleDepartmentChange}
        onEmploymentTypeChange={handleEmploymentTypeChange}
        onReasonForHiringChange={handleReasonForHiringChange}
        onYearsOfExperienceChange={handleYearsOfExperienceChange}
        onOpeningsChange={handleOpeningsChange}
        onUrgencyChange={handleUrgencyChange}
        onBudgetMinChange={handleBudgetMinChange}
        onBudgetMaxChange={handleBudgetMaxChange}
        onRecruiterChange={handleRecruiterChange}
        onRecruitmentStrategyChange={handleRecruitmentStrategyChange}
        onReferralRewardChange={handleReferralRewardChange}
        onPostingVisibilityChange={handlePostingVisibilityChange}
        onHiringWorkflowChange={handleHiringWorkflowChange}
        onConfirmationEmailChange={handleConfirmationEmailChange}
        onDisplayPriorityChange={handleDisplayPriorityChange}
        onCoverFileChange={handleCoverFileChange}
        onQuestionRequirementChange={handleQuestionRequirementChange}
        onAddCustomQuestion={handleAddCustomQuestion}
        onRemoveQuestion={handleRemoveQuestion}
        onSaveDraft={handleSaveDraftClick}
        onSubmit={handleSubmitClick}
      />
    </div>
  );
}
