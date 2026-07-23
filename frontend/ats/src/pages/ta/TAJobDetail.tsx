import type { JSX } from 'react';

import { RevisionHistorySection } from '#/components/common/RevisionHistorySection';
import { JobDetailAssessmentCard } from '#/components/hm/job-detail/JobDetailAssessmentCard';
import { JobDetailBackNav } from '#/components/hm/job-detail/JobDetailBackNav';
import { JobDetailPipelineDesignCard } from '#/components/hm/job-detail/JobDetailPipelineDesignCard';
import { JobDetailPipelineSection } from '#/components/hm/job-detail/JobDetailPipelineSection';
import { JobDetailSkeleton } from '#/components/hm/job-detail/JobDetailSkeleton';
import { JobDetailSummaryCard } from '#/components/hm/job-detail/JobDetailSummaryCard';
import { TAApprovalPanel } from '#/components/ta/TAApprovalPanel';
import { TARecruiterSection } from '#/components/ta/TARecruiterSection';
import { TA_APPROVAL_QUEUE_LABEL } from '#/constants';
import { useTAJobDetail } from '#/hooks/ta/useTAJobDetail';

export default function TAJobDetail(): JSX.Element {
  const {
    req,
    title,
    description,
    budgetLabel,
    openingsLabel,
    roundsSummary,
    closureReasonLabel,
    showAssessment,
    assessmentDescription,
    assessmentUrl,
    assessmentInstructions,
    recruiterName,
    revisionHistory,
    showApprovalPanel,
    showPipelineCta,
    pipelineNotBuiltText,
    recruiterOptions,
    salaryMin,
    salaryMax,
    strategy,
    revisionComment,
    errors,
    approving,
    requestingRevision,
    isPending,
    isError,
    handleBackClick,
    handleEditClick,
    handleOpenPipelineBoard,
    handleSelectRecruiter,
    handleSalaryMinChange,
    handleSalaryMaxChange,
    handleStrategyChange,
    handleRevisionCommentChange,
    handleApprove,
    handleRequestRevision,
  } = useTAJobDetail();

  return (
    <div className='max-w-[1100px]'>
      <JobDetailBackNav onBack={handleBackClick} label={TA_APPROVAL_QUEUE_LABEL} />

      {isPending ? (
        <JobDetailSkeleton />
      ) : isError || !req ? (
        <p className='text-sm text-ink-3'>Request not found.</p>
      ) : (
        <>
          <div className='mb-4 rounded-card border border-line bg-cats-white p-6 shadow-sh-1'>
            <JobDetailSummaryCard
              req={req}
              title={title}
              description={description}
              budgetLabel={budgetLabel}
              openingsLabel={openingsLabel}
              closureReasonLabel={closureReasonLabel}
              onEdit={handleEditClick}
              allowManagerEdit
            />
            {showApprovalPanel && (
              <TAApprovalPanel
                recruiterOptions={recruiterOptions}
                salaryMin={salaryMin}
                salaryMax={salaryMax}
                strategy={strategy}
                revisionComment={revisionComment}
                errors={errors}
                approving={approving}
                requestingRevision={requestingRevision}
                onSelectRecruiter={handleSelectRecruiter}
                onSalaryMinChange={handleSalaryMinChange}
                onSalaryMaxChange={handleSalaryMaxChange}
                onStrategyChange={handleStrategyChange}
                onRevisionCommentChange={handleRevisionCommentChange}
                onApprove={handleApprove}
                onRequestRevision={handleRequestRevision}
              />
            )}
          </div>

          {recruiterName && <TARecruiterSection recruiterName={recruiterName} />}
          <RevisionHistorySection entries={revisionHistory} />
          <JobDetailPipelineDesignCard roundsSummary={roundsSummary} rounds={req.rounds} />
          {showAssessment && (
            <JobDetailAssessmentCard
              description={assessmentDescription}
              url={assessmentUrl}
              instructions={assessmentInstructions}
            />
          )}
          <JobDetailPipelineSection
            showPipelineCta={showPipelineCta}
            pipelineNotBuiltText={pipelineNotBuiltText}
            onOpenPipeline={handleOpenPipelineBoard}
          />
        </>
      )}
    </div>
  );
}
