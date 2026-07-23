import type { JobCreateWizardErrorKey, WizardState } from '#/types/jobs/jobCreate.types';
import type {
  ConfirmationEmail,
  EmploymentType,
  HiringWorkflow,
  PostingVisibility,
  QuestionRequirement,
  ReasonForHiring,
  UrgencyLevel,
} from '#/types/jobs/jobRequest.types';

export interface JobCreateUrgencyOptionProps {
  option: { value: UrgencyLevel; label: string };
  selected: UrgencyLevel;
  onSelect: (urgency: UrgencyLevel) => void;
}

export interface JobCreateEmploymentTypeOptionProps {
  option: { value: EmploymentType; label: string };
  selected: EmploymentType;
  onSelect: (employmentType: EmploymentType) => void;
}

export interface JobRequestFormProps {
  draftId: number | null;
  state: WizardState;
  errors: Partial<Record<JobCreateWizardErrorKey, string>>;
  submitting: boolean;
  showRevisionBanner: boolean;
  revisionComment: string | null;
  canManageBudget: boolean;
  canManageRecruiter: boolean;
  showPostingSections: boolean;
  coverFileName: string | null;
  coverUploading: boolean;
  directApprove: boolean;
  recruiterOptions: Array<{ id: number; name: string; selected: boolean }>;
  onCancel: () => void;
  onTitleChange: (title: string) => void;
  onDescriptionChange: (description: string) => void;
  onDepartmentChange: (department: string) => void;
  onEmploymentTypeChange: (employmentType: EmploymentType) => void;
  onReasonForHiringChange: (reasonForHiring: ReasonForHiring) => void;
  onYearsOfExperienceChange: (yearsOfExperience: string) => void;
  onOpeningsChange: (n: number) => void;
  onUrgencyChange: (urgency: UrgencyLevel) => void;
  onBudgetMinChange: (budgetMin: number | null) => void;
  onBudgetMaxChange: (budgetMax: number | null) => void;
  onRecruiterChange: (recruiterId: number) => void;
  onRecruitmentStrategyChange: (strategy: string) => void;
  onReferralRewardChange: (enabled: boolean) => void;
  onPostingVisibilityChange: (visibility: PostingVisibility) => void;
  onHiringWorkflowChange: (workflow: HiringWorkflow) => void;
  onConfirmationEmailChange: (email: ConfirmationEmail) => void;
  onDisplayPriorityChange: (priority: number) => void;
  onCoverFileChange: (file: File | null) => void;
  onQuestionRequirementChange: (index: number, requirement: QuestionRequirement) => void;
  onAddCustomQuestion: (label: string) => void;
  onRemoveQuestion: (index: number) => void;
  onSaveDraft: () => void;
  onSubmit: () => void;
}

export interface JobPostingSectionProps {
  state: WizardState;
  coverFileName: string | null;
  coverUploading: boolean;
  onReferralRewardChange: (enabled: boolean) => void;
  onPostingVisibilityChange: (visibility: PostingVisibility) => void;
  onHiringWorkflowChange: (workflow: HiringWorkflow) => void;
  onConfirmationEmailChange: (email: ConfirmationEmail) => void;
  onDisplayPriorityChange: (priority: number) => void;
  onCoverFileChange: (file: File | null) => void;
  onQuestionRequirementChange: (index: number, requirement: QuestionRequirement) => void;
  onAddCustomQuestion: (label: string) => void;
  onRemoveQuestion: (index: number) => void;
}

export interface JobCreateRevisionBannerProps {
  comment: string | null;
}
