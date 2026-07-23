import type { JSX } from 'react';

import { RevisionHistorySection } from '#/components/common/RevisionHistorySection';
import { JobDetailAssessmentCard } from '#/components/hm/job-detail/JobDetailAssessmentCard';
import { JobDetailBackNav } from '#/components/hm/job-detail/JobDetailBackNav';
import { JobDetailPipelineDesignCard } from '#/components/hm/job-detail/JobDetailPipelineDesignCard';
import { JobDetailPipelineSection } from '#/components/hm/job-detail/JobDetailPipelineSection';
import { JobDetailRevisionBanner } from '#/components/hm/job-detail/JobDetailRevisionBanner';
import { JobDetailSkeleton } from '#/components/hm/job-detail/JobDetailSkeleton';
import { JobDetailSummaryCard } from '#/components/hm/job-detail/JobDetailSummaryCard';
import { useJobDetail } from '#/hooks/hm/useJobDetail';

export default function JobDetail(): JSX.Element {
  const {
    req,
    title,
    description,
    budgetLabel,
    openingsLabel,
    roundsSummary,
    revisionComment,
    revisionHistory,
    showRevisionBanner,
    showAssessment,
    assessmentDescription,
    assessmentUrl,
    assessmentInstructions,
    showPipelineCta,
    pipelineNotBuiltText,
    closureReasonLabel,
    isPending,
    isError,
    handleBackClick,
    handleEditResubmitClick,
  } = useJobDetail();

  return (
    <div className='max-w-[1100px]'>
      <JobDetailBackNav onBack={handleBackClick} />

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
              onEdit={handleEditResubmitClick}
            />
            {showRevisionBanner && (
              <JobDetailRevisionBanner comment={revisionComment} onEditResubmit={handleEditResubmitClick} />
            )}
          </div>

          <RevisionHistorySection entries={revisionHistory} />
          <JobDetailPipelineDesignCard roundsSummary={roundsSummary} rounds={req.rounds} />
          {showAssessment && (
            <JobDetailAssessmentCard
              description={assessmentDescription}
              url={assessmentUrl}
              instructions={assessmentInstructions}
            />
          )}
          <JobDetailPipelineSection showPipelineCta={showPipelineCta} pipelineNotBuiltText={pipelineNotBuiltText} />
        </>
      )}
    </div>
  );
}
