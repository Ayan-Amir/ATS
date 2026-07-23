import { ChartNoAxesCombined, Home, Kanban, LayoutDashboard, ListChecks } from 'lucide-react';

import { ROUTES } from '#/constants/routes';
import type { TableSkeletonColumnConfig } from '#/types/common/tableSkeleton.types';
import type { WizardState } from '#/types/jobs/jobCreate.types';
import {
  REQUEST_STATUS_FILTER_ALL,
  type RequestStatus,
  type RequestStatusFilterItem,
  type RequestTabItem,
  type UrgencyLevel,
} from '#/types/jobs/jobRequest.types';
import type { AppLayoutNavItem } from '#/types/layout/appLayout.types';

export const JOB_REQUEST_STATUS = {
  DRAFT: 'DRAFT',
  PENDING_APPROVAL: 'PENDING_APPROVAL',
  REVISION_REQUESTED: 'REVISION_REQUESTED',
  APPROVED: 'APPROVED',
  POSTED: 'POSTED',
  CLOSED: 'CLOSED',
} as const;

export const URGENCY_LEVEL = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
} as const;

export const JOB_CARD_DESCRIPTION_MODE = {
  PREVIEW: 'preview',
  RICH: 'rich',
} as const;

export type JobCardMarkdownDescriptionMode = (typeof JOB_CARD_DESCRIPTION_MODE)[keyof typeof JOB_CARD_DESCRIPTION_MODE];

export type JobRequestBadgeStyle = {
  label: string;
  bg: string;
  border: string;
  color: string;
  dot?: string;
};

export const JOB_REQUEST_STATUS_BADGE: Record<RequestStatus, JobRequestBadgeStyle> = {
  [JOB_REQUEST_STATUS.DRAFT]: {
    label: 'Draft',
    bg: 'bg-neutral-tint',
    border: 'border-neutral-line',
    color: 'text-neutral',
    dot: 'bg-neutral',
  },
  [JOB_REQUEST_STATUS.PENDING_APPROVAL]: {
    label: 'Pending approval',
    bg: 'bg-warning-tint',
    border: 'border-warning-line',
    color: 'text-warning',
    dot: 'bg-warning',
  },
  [JOB_REQUEST_STATUS.REVISION_REQUESTED]: {
    label: 'Needs revision',
    bg: 'bg-red-tint',
    border: 'border-red/20',
    color: 'text-red',
    dot: 'bg-red',
  },
  [JOB_REQUEST_STATUS.APPROVED]: {
    label: 'Approved',
    bg: 'bg-success-tint',
    border: 'border-success-line',
    color: 'text-success',
    dot: 'bg-success',
  },
  [JOB_REQUEST_STATUS.POSTED]: {
    label: 'Posted',
    bg: 'bg-info-tint',
    border: 'border-info-line',
    color: 'text-info',
    dot: 'bg-info',
  },
  [JOB_REQUEST_STATUS.CLOSED]: {
    label: 'Closed',
    bg: 'bg-neutral-tint',
    border: 'border-neutral-line',
    color: 'text-ink-3',
    dot: 'bg-ink-4',
  },
};

export const JOB_REQUEST_URGENCY_BADGE: Record<UrgencyLevel, JobRequestBadgeStyle> = {
  [URGENCY_LEVEL.LOW]: {
    label: 'Low',
    bg: 'bg-neutral-tint',
    border: 'border-neutral-line',
    color: 'text-neutral',
  },
  [URGENCY_LEVEL.MEDIUM]: {
    label: 'Medium',
    bg: 'bg-warning-tint',
    border: 'border-warning-line',
    color: 'text-warning',
  },
  [URGENCY_LEVEL.HIGH]: {
    label: 'High',
    bg: 'bg-red-tint',
    border: 'border-red/20',
    color: 'text-red',
  },
};

export const JOB_CREATE_QUERY = {
  DRAFT: 'draft',
} as const;

export const JOB_CREATE_DEFAULTS = {
  OPENINGS: 1,
} satisfies { OPENINGS: number };

export const INITIAL_WIZARD_STATE: WizardState = {
  title: '',
  description: '',
  department: '',
  employmentType: 'FULL_TIME',
  reasonForHiring: 'NEW_HEADCOUNT',
  yearsOfExperience: '',
  numberOfOpenings: JOB_CREATE_DEFAULTS.OPENINGS,
  urgency: URGENCY_LEVEL.MEDIUM,
  budgetMin: null,
  budgetMax: null,
  recruiter: null,
  recruitmentStrategy: '',
  referralRewardEnabled: false,
  postingVisibility: 'INTERNAL',
  hiringWorkflow: 'STANDARD',
  confirmationEmail: 'DEFAULT',
  displayPriority: 1,
  applicationQuestions: [],
};

export const POSTING_VISIBILITY_OPTIONS = [
  { value: 'INTERNAL', label: 'Internal' },
  { value: 'EXTERNAL', label: 'External' },
] as const;

export const HIRING_WORKFLOW_OPTIONS = [
  { value: 'STANDARD', label: 'Standard Hiring Workflow' },
  { value: 'FAST_TRACK', label: 'Fast-Track Hiring Workflow' },
  { value: 'EXECUTIVE', label: 'Executive Hiring Workflow' },
] as const;

export const CONFIRMATION_EMAIL_OPTIONS = [
  { value: 'DEFAULT', label: 'Default Confirmation Email' },
  { value: 'EXECUTIVE', label: 'Executive Confirmation Email' },
  { value: 'NONE', label: 'No Confirmation Email' },
] as const;

export const QUESTION_REQUIREMENT = {
  OPTIONAL: 'OPTIONAL',
  MANDATORY: 'MANDATORY',
} as const;

export const JOB_CREATE_OPENINGS_MAX = 999;

export const PERMISSION = {
  BUDGET_MANAGE: 'core.ats_bdg_manage',
  JOB_APPROVE: 'core.ats_job_approve',
  JOB_MANAGE_ALL: 'core.ats_job_manage_all',
} as const;

export const JOB_CREATE_TITLE_MAX_LENGTH = 255;

export const JOB_CREATE_DESCRIPTION_MAX_LENGTH = 5000;

export const TA_REVIEW_STRATEGY_MAX_LENGTH = 2000;

export const TA_REVIEW_REVISION_MAX_LENGTH = 2000;

export const EMPLOYMENT_TYPE_OPTIONS = [
  { value: 'FULL_TIME', label: 'Full-time' },
  { value: 'PART_TIME', label: 'Part-time' },
  { value: 'CONTRACT', label: 'Contract' },
] as const;

export const REASON_FOR_HIRING_OPTIONS = [
  { value: 'NEW_HEADCOUNT', label: 'New headcount' },
  { value: 'REPLACEMENT', label: 'Replacement' },
] as const;

export const DEPARTMENT_OPTIONS = [
  { value: 'SALES_AND_MARKETING', label: 'Sales & Marketing' },
  { value: 'DESIGN_DEPARTMENT', label: 'Design Department' },
  { value: 'MARKETING_DEPARTMENT', label: 'Marketing Department' },
  { value: 'GENERATIVE_AI_DEPARTMENT', label: 'Generative AI Department' },
  { value: 'SOFTWARE_DEVELOPMENT_DEPARTMENT', label: 'Software Development Department' },
  { value: 'HR_AND_ADMIN_DEPARTMENT', label: 'HR & Admin Department' },
  { value: 'BUSINESS_DEVELOPMENT_DEPARTMENT', label: 'Business Development Department' },
  { value: 'SQA_DEPARTMENT', label: 'SQA Department' },
] as const;

export const JOB_CREATE_URGENCY_OPTIONS = [
  { value: URGENCY_LEVEL.LOW, label: 'Low' },
  { value: URGENCY_LEVEL.MEDIUM, label: 'Medium' },
  { value: URGENCY_LEVEL.HIGH, label: 'High' },
] as const;

export const HM_REQUEST_TABS: RequestTabItem[] = [
  { key: JOB_REQUEST_STATUS.PENDING_APPROVAL, label: 'Pending approval' },
  { key: JOB_REQUEST_STATUS.REVISION_REQUESTED, label: 'Needs revision' },
  { key: JOB_REQUEST_STATUS.APPROVED, label: 'Approved' },
  { key: JOB_REQUEST_STATUS.POSTED, label: 'Posted' },
  { key: JOB_REQUEST_STATUS.DRAFT, label: 'Draft' },
  { key: JOB_REQUEST_STATUS.CLOSED, label: 'Closed' },
];

export const HM_REQUEST_STATUS_FILTER_OPTIONS: RequestStatusFilterItem[] = [
  { key: REQUEST_STATUS_FILTER_ALL, label: 'All' },
  ...HM_REQUEST_TABS,
];

/** Items shown per page across HM listing views. */
export const PAGE_SIZE = 10;

export const JOB_AUDIT_EVENT_TYPE = {
  REVISION_REQUESTED: 'REVISION_REQUESTED',
} as const;

export const JOB_CLOSURE_REASON_LABEL: Record<string, string> = {
  HIRED: 'Hired',
  NO_NEED: 'No need for position',
  BUDGET_CONSTRAINT: 'Budget constraint',
  PARTIALLY_FILLED_CLOSING_EARLY: 'Partially filled — closing early',
};

export const HM_OVERVIEW_TABLE_HEADERS = ['Job', 'Status', 'Urgency', 'Created at', 'Openings', 'Actions'] as const;

export const HM_OVERVIEW_TABLE_SKELETON_COLUMNS: readonly TableSkeletonColumnConfig[] = [
  { key: 'job', header: 'Job', cell: 'primaryWithMeta' },
  { key: 'status', header: 'Status', cell: 'pill' },
  { key: 'urgency', header: 'Urgency', cell: 'pillSmall' },
  { key: 'created', header: 'Created at', cell: 'text' },
  { key: 'openings', header: 'Openings', cell: 'shortText' },
  { key: 'actions', header: 'Actions', cell: 'action' },
];

export const APP_LAYOUT_SIDEBAR = {
  EXPANDED_WIDTH_PX: 300,
  COLLAPSED_WIDTH_PX: 72,
} as const;

export const HM_JOB_REQUEST_LABEL = 'Job Request';

export const HM_NAV: AppLayoutNavItem[] = [
  {
    to: ROUTES.HOME,
    label: 'Overview',
    exact: true,
    icon: LayoutDashboard,
  },
  {
    to: ROUTES.HM_REQUESTS,
    label: HM_JOB_REQUEST_LABEL,
    icon: Home,
  },
];

export const HTTP_STATUS = {
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
} as const;

export const STAFF_ROLE = {
  HIRING_MANAGER: 'HIRING_MANAGER',
  TA_MANAGER: 'TA_MANAGER',
  RECRUITER: 'RECRUITER',
  INTERVIEWER: 'INTERVIEWER',
  EMPLOYEE: 'EMPLOYEE',
  CANDIDATE: 'CANDIDATE',
} as const;

/** Display labels for `StaffUser.role` keys from `users/auth/me/`. */
export const STAFF_ROLE_LABEL: Record<string, string> = {
  [STAFF_ROLE.HIRING_MANAGER]: 'Hiring Manager',
  [STAFF_ROLE.TA_MANAGER]: 'Talent Acquisition Manager',
  [STAFF_ROLE.RECRUITER]: 'Recruiter',
  [STAFF_ROLE.INTERVIEWER]: 'Interviewer',
  [STAFF_ROLE.EMPLOYEE]: 'Employee',
  [STAFF_ROLE.CANDIDATE]: 'Candidate',
};

export const TA_APPROVAL_QUEUE_LABEL = 'Approval Queue';

export const TA_NAV: AppLayoutNavItem[] = [
  {
    to: ROUTES.HOME,
    label: 'Overview',
    exact: true,
    icon: LayoutDashboard,
  },
  {
    to: ROUTES.HM_REQUESTS,
    label: TA_APPROVAL_QUEUE_LABEL,
    icon: Home,
  },
  {
    to: ROUTES.PIPELINES,
    label: 'Pipelines',
    icon: Kanban,
  },
  {
    to: ROUTES.RECRUITER_PERFORMANCE,
    label: 'Recruiter Performance',
    icon: ChartNoAxesCombined,
  },
  {
    to: ROUTES.QUESTION_BANK,
    label: 'Question Bank',
    icon: ListChecks,
  },
];

export const TAB_PARAM = 'tab';

export const TA_QUEUE_TAB = {
  PENDING: 'pending',
  REVISION: 'revision',
  PROCESSED: 'processed',
  DRAFTS: 'drafts',
} as const;

export type TAQueueTab = (typeof TA_QUEUE_TAB)[keyof typeof TA_QUEUE_TAB];

/** Answer input types a default application question can use. */
export const QUESTION_TYPE_OPTIONS = [
  { value: 'TEXT', label: 'Text' },
  { value: 'DROPDOWN', label: 'Dropdown' },
  { value: 'DATE', label: 'Date' },
] as const;

/** Comma-separated `status_in` values backing each approval-queue tab. */
export const TA_QUEUE_TAB_STATUS_IN: Record<TAQueueTab, string> = {
  [TA_QUEUE_TAB.PENDING]: JOB_REQUEST_STATUS.PENDING_APPROVAL,
  [TA_QUEUE_TAB.REVISION]: JOB_REQUEST_STATUS.REVISION_REQUESTED,
  [TA_QUEUE_TAB.PROCESSED]: [JOB_REQUEST_STATUS.APPROVED, JOB_REQUEST_STATUS.POSTED, JOB_REQUEST_STATUS.CLOSED].join(
    ','
  ),
  // Own drafts only — scoped with `mine=true`, since a TA Manager can otherwise see everyone's requests.
  [TA_QUEUE_TAB.DRAFTS]: JOB_REQUEST_STATUS.DRAFT,
};

export const TA_QUEUE_TABS: Array<{ key: TAQueueTab; label: string }> = [
  { key: TA_QUEUE_TAB.PENDING, label: 'Pending approval' },
  { key: TA_QUEUE_TAB.REVISION, label: 'Revision requested' },
  { key: TA_QUEUE_TAB.PROCESSED, label: 'Approved & closed' },
  { key: TA_QUEUE_TAB.DRAFTS, label: 'My drafts' },
];

/** Overview table for the TA landing screen: everything that is or was in flight. */
export const TA_OVERVIEW_STATUS_IN = [
  JOB_REQUEST_STATUS.PENDING_APPROVAL,
  JOB_REQUEST_STATUS.REVISION_REQUESTED,
  JOB_REQUEST_STATUS.APPROVED,
  JOB_REQUEST_STATUS.POSTED,
].join(',');

/** Requests whose candidate pipeline exists (built at approval). */
export const PIPELINE_STATUS_IN = [
  JOB_REQUEST_STATUS.APPROVED,
  JOB_REQUEST_STATUS.POSTED,
  JOB_REQUEST_STATUS.CLOSED,
].join(',');

export const PIPELINES_TABLE_HEADERS = ['Job', 'Status', 'Urgency', 'Candidates', 'Actions'] as const;

export const RECRUITER_PERFORMANCE_TABLE_HEADERS = [
  'Recruiter',
  'Active roles',
  'Closed (hired)',
  'Candidates in pipeline',
  'Openings filled',
] as const;

export const SCORECARD_VERDICT = {
  RECOMMENDED: 'RECOMMENDED',
  DEFERRED: 'DEFERRED',
  REJECTED: 'REJECTED',
} as const;

export const SCORECARD_VERDICT_BADGE: Record<string, JobRequestBadgeStyle> = {
  [SCORECARD_VERDICT.RECOMMENDED]: {
    label: 'Recommended',
    bg: 'bg-success-tint',
    border: 'border-success-line',
    color: 'text-success',
  },
  [SCORECARD_VERDICT.DEFERRED]: {
    label: 'Deferred',
    bg: 'bg-warning-tint',
    border: 'border-warning-line',
    color: 'text-warning',
  },
  [SCORECARD_VERDICT.REJECTED]: {
    label: 'Rejected',
    bg: 'bg-red-tint',
    border: 'border-red/20',
    color: 'text-red',
  },
};

export const NO_SCORECARD_BADGE: JobRequestBadgeStyle = {
  label: 'No scorecard',
  bg: 'bg-neutral-tint',
  border: 'border-neutral-line',
  color: 'text-neutral',
};

export const PIPELINE_HIRED_BADGE: JobRequestBadgeStyle = {
  label: 'Hired',
  bg: 'bg-success-tint',
  border: 'border-success-line',
  color: 'text-success',
};

/** Neutral avatar tones, indexed deterministically (e.g. by id) per candidate. */
export const AVATAR_TONES = ['bg-av-1', 'bg-av-2', 'bg-av-3', 'bg-av-4', 'bg-av-5'] as const;

/** Pseudo-column for applications not yet moved onto a pipeline stage. */
export const PIPELINE_APPLIED_COLUMN_ID = 'applied';
export const PIPELINE_APPLIED_COLUMN_LABEL = 'Applied';

/** `htmlFor` / `id` values for TA job approval form fields. */
export const TA_APPROVAL_FIELD_ID = {
  SALARY_MIN: 'ta-approval-salary-min',
  SALARY_MAX: 'ta-approval-salary-max',
  STRATEGY: 'ta-approval-strategy',
  REVISION_COMMENT: 'ta-approval-revision-comment',
} as const;

export const GET = 'get';
export const POST = 'post';
export const PUT = 'put';
export const DELETE = 'delete';
export const PATCH = 'patch';

export const TYPE_OF = {
  OBJECT: 'object',
  STRING: 'string',
} as const;

export const DATE_FORMAT = {
  MMM_D_YYYY: 'MMM D, YYYY',
  MMM_D_YYYY_H_MM_A: 'MMM D, YYYY · h:mm A',
} as const;

export const isString = (value: unknown): value is string => typeof value === TYPE_OF.STRING;

export const TOAST_VARIANT = {
  SUCCESS: 'success',
  ERROR: 'error',
} as const;

export const TOAST = {
  AUTO_CLOSE_MS: 4500,
  MAX_VISIBLE: 4,
} as const;

export const STAFF_LOGIN_BRAND_STATS = [
  { value: '7', label: 'Roles' },
  { value: '14', label: 'Workflows' },
  { value: '1', label: 'Source of truth' },
] as const;

export const STAFF_LOGIN_PREVIEW_CAPTIONS = [
  { id: 'pipeline', label: 'Pipeline', text: 'Move candidates through stages.' },
  { id: 'referrals', label: 'Referrals', text: 'Refer a candidate in seconds.' },
  { id: 'scorecards', label: 'Scorecards', text: 'Score interviews consistently.' },
] as const;

export const SLIDE_IDS = ['kanban', 'referrals', 'scorecards'] as const;

export const RATING_DOT_COUNT = 5;

export const KEYBOARD_KEY = {
  ARROW_RIGHT: 'ArrowRight',
  ARROW_LEFT: 'ArrowLeft',
  ENTER: 'Enter',
} as const;
