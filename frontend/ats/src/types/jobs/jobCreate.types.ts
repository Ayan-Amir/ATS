import type { z } from 'zod';

import type { jobCreateFormSchema } from '#/schemas/jobCreateSchema';
import type {
  ConfirmationEmail,
  EmploymentType,
  HiringWorkflow,
  JobRequestQuestion,
  PostingVisibility,
  ReasonForHiring,
  UrgencyLevel,
} from '#/types/jobs/jobRequest.types';

export interface WizardState {
  title: string;
  description: string;
  department: string;
  employmentType: EmploymentType;
  reasonForHiring: ReasonForHiring;
  yearsOfExperience: string;
  numberOfOpenings: number;
  urgency: UrgencyLevel;
  budgetMin: number | null;
  budgetMax: number | null;
  recruiter: number | null;
  recruitmentStrategy: string;
  referralRewardEnabled: boolean;
  postingVisibility: PostingVisibility;
  hiringWorkflow: HiringWorkflow;
  confirmationEmail: ConfirmationEmail;
  displayPriority: number;
  applicationQuestions: JobRequestQuestion[];
}

export type JobCreateWizardErrorKey =
  | 'title'
  | 'department'
  | 'openings'
  | 'yearsOfExperience'
  | 'description'
  | 'budget'
  | 'recruiter'
  | 'strategy';

export type JobCreateFormData = z.infer<typeof jobCreateFormSchema>;
