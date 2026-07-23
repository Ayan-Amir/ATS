import type { InterviewRound, JobOpeningRequest } from '#/types/jobs/jobRequest.types';

export interface JobDetailSummaryCardProps {
  req: JobOpeningRequest;
  title: string;
  description: string;
  budgetLabel: string | null;
  openingsLabel: string;
  closureReasonLabel: string | null;
  /** Omit to hide the Edit action (e.g. on read-only TA job detail). */
  onEdit?: () => void;
  /** TA Manager job detail: lets onEdit also edit a request that's pending approval, not just draft/revision. */
  allowManagerEdit?: boolean;
}

export interface JobDetailBackNavProps {
  onBack: () => void;
  /** Destination name after "Back to" — defaults to the HM job requests label. */
  label?: string;
}

export interface JobDetailRevisionBannerProps {
  comment: string | null;
  onEditResubmit: () => void;
}

export interface JobDetailPipelineDesignCardProps {
  roundsSummary: string;
  rounds: InterviewRound[];
}

export interface JobDetailAssessmentCardProps {
  description: string;
  url: string;
  instructions: string;
}

export interface JobDetailPipelineSectionProps {
  showPipelineCta: boolean;
  pipelineNotBuiltText: string;
  /** Enables the board CTA; omit while the board screen is unavailable for the role. */
  onOpenPipeline?: () => void;
}
