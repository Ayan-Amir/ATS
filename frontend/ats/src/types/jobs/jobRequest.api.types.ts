import type {
  ConfirmationEmail,
  EmploymentType,
  HiringWorkflow,
  JobRequestQuestion,
  PostingVisibility,
  ReasonForHiring,
  RequestStatus,
  UrgencyLevel,
} from './jobRequest.types';

export interface JobPostingPayloadFields {
  referralRewardEnabled?: boolean;
  postingVisibility?: PostingVisibility;
  hiringWorkflow?: HiringWorkflow;
  confirmationEmail?: ConfirmationEmail;
  displayPriority?: number;
  applicationQuestions?: JobRequestQuestion[];
  coverImage?: number | null;
}

export interface JobRequestsPageParams {
  page: number;
  status?: RequestStatus;
  /** Comma-separated statuses for the backend `status_in` filter. */
  statusIn?: string;
  /** Job title search. */
  search?: string;
  /** Scope the list down to requests the current user authored (e.g. own drafts). */
  mine?: boolean;
}

/** Per-status request counts from `jobs/requests/stats/` (keys camelized from status values). */
export interface JobRequestStats {
  draft: number;
  pendingApproval: number;
  revisionRequested: number;
  approved: number;
  posted: number;
  closed: number;
}

export interface ApproveJobRequestPayload {
  recruiter: number;
  budgetSalaryBand: string;
  recruitmentStrategy?: string;
}

export interface RequestRevisionPayload {
  comment: string;
}

export interface CreateJobRequestPayload extends JobPostingPayloadFields {
  title: string;
  description: string;
  department: string;
  employmentType: EmploymentType;
  reasonForHiring: ReasonForHiring;
  yearsOfExperience: string;
  numberOfOpenings: number;
  urgency: UrgencyLevel;
  budgetMin?: number | null;
  budgetMax?: number | null;
  rounds: Array<{
    name: string;
    order: number;
    dimensions: Array<{ name: string; order: number }>;
  }>;
  assessmentEnabled?: boolean;
  assessmentDescription?: string;
  assessmentUrl?: string;
  assessmentInstructions?: string;
}

export interface UpdateJobRequestPayload extends JobPostingPayloadFields {
  title?: string;
  description?: string;
  department?: string;
  employmentType?: EmploymentType;
  reasonForHiring?: ReasonForHiring;
  yearsOfExperience?: string;
  numberOfOpenings?: number;
  urgency?: UrgencyLevel;
  budgetMin?: number | null;
  budgetMax?: number | null;
  recruiter?: number | null;
  recruitmentStrategy?: string;
  rounds?: Array<{
    name: string;
    order: number;
    dimensions: Array<{ name: string; order: number }>;
  }>;
  assessmentEnabled?: boolean;
  assessmentDescription?: string;
  assessmentUrl?: string;
  assessmentInstructions?: string;
}
