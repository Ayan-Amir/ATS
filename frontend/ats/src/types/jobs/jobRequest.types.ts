export type UrgencyLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export type EmploymentType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT';

export type ReasonForHiring = 'NEW_HEADCOUNT' | 'REPLACEMENT';

export type RequestStatus = 'DRAFT' | 'PENDING_APPROVAL' | 'REVISION_REQUESTED' | 'APPROVED' | 'POSTED' | 'CLOSED';

export type PostingVisibility = 'INTERNAL' | 'EXTERNAL';

export type HiringWorkflow = 'STANDARD' | 'FAST_TRACK' | 'EXECUTIVE';

export type ConfirmationEmail = 'DEFAULT' | 'EXECUTIVE' | 'NONE';

export type QuestionRequirement = 'OPTIONAL' | 'MANDATORY';

export interface JobRequestQuestion {
  id?: number;
  label: string;
  fieldType: 'TEXT' | 'DROPDOWN' | 'DATE';
  requirement: QuestionRequirement | null;
  order: number;
}

export interface EvaluationDimension {
  id?: number;
  name: string;
  order: number;
}

export interface InterviewRound {
  id?: number;
  name: string;
  order: number;
  dimensions: EvaluationDimension[];
}

export interface JobOpeningRequest {
  id: number;
  title: string;
  description: string;
  department: string;
  employmentType: EmploymentType;
  reasonForHiring: ReasonForHiring;
  yearsOfExperience: string;
  numberOfOpenings: number;
  openingsFilled: number;
  urgency: UrgencyLevel;
  budgetMin: number | null;
  budgetMax: number | null;
  status: RequestStatus;
  budgetSalaryBand: string;
  recruitmentStrategy: string;
  recruiter: number | null;
  approvedBy: number | null;
  approvedAt: string | null;
  closureReason: string | null;
  assessmentEnabled: boolean;
  assessmentDescription: string;
  assessmentUrl: string;
  assessmentInstructions: string;
  referralRewardEnabled: boolean;
  postingVisibility: PostingVisibility;
  hiringWorkflow: HiringWorkflow;
  confirmationEmail: ConfirmationEmail;
  displayPriority: number;
  coverImage: string | null;
  rounds: InterviewRound[];
  applicationQuestions: JobRequestQuestion[];
  applicationsCount: number;
  created: string;
  modified: string;
}

/** Each requests tab now maps to a single status filtered server-side. */
export type RequestTab = RequestStatus;

export const REQUEST_STATUS_FILTER_ALL = 'all' as const;

export type RequestStatusFilter = typeof REQUEST_STATUS_FILTER_ALL | RequestStatus;

export interface RequestTabItem {
  key: RequestTab;
  label: string;
}

export interface RequestStatusFilterItem {
  key: RequestStatusFilter;
  label: string;
}
