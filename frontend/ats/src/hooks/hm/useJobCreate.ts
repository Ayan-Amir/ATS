import { useEffect, useRef, useState } from 'react';

import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';

import {
  INITIAL_WIZARD_STATE,
  JOB_AUDIT_EVENT_TYPE,
  JOB_CREATE_QUERY,
  JOB_REQUEST_STATUS,
  MESSAGES,
  PERMISSION,
  REGEX,
  ROUTES,
  STAFF_ROLE,
} from '#/constants';
import { useAuth } from '#/context/AuthContext';
import { useImageMutations } from '#/data/core/mutations/imageMutations';
import { useJobRequestMutations } from '#/data/jobs/mutations/jobRequestMutations';
import { useJobRequestQuery } from '#/data/jobs/queries/getJobRequest';
import { useJobRequestAuditEventsQuery } from '#/data/jobs/queries/getJobRequestAuditEvents';
import { useQuestionBankQuery } from '#/data/jobs/queries/getQuestionBank';
import { useStaffUsersQuery } from '#/data/users/queries/getStaffUsers';
import { jobCreateFormSchema } from '#/schemas/jobCreateSchema';
import type { JobCreateWizardErrorKey, WizardState } from '#/types/jobs/jobCreate.types';
import type {
  ConfirmationEmail,
  EmploymentType,
  HiringWorkflow,
  JobRequestQuestion,
  PostingVisibility,
  QuestionRequirement,
  ReasonForHiring,
  UrgencyLevel,
} from '#/types/jobs/jobRequest.types';
import { staffUserFullName } from '#/utils';
import { getApiErrorMessage } from '#/utils/authErrors';

export function useJobCreate() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const draftParam = searchParams.get(JOB_CREATE_QUERY.DRAFT);
  const draftId = draftParam ? parseInt(draftParam, 10) : null;

  const { user } = useAuth();
  const canManageBudget = Boolean(user?.permissions.includes(PERMISSION.BUDGET_MANAGE));
  const directApprove = Boolean(user?.permissions.includes(PERMISSION.JOB_APPROVE));
  const canManageRecruiter = Boolean(user?.permissions.includes(PERMISSION.JOB_MANAGE_ALL));
  // The Job Posting / Question Bank / Referral sections are TA Manager-only.
  const showPostingSections = user?.role === STAFF_ROLE.TA_MANAGER;

  const [wizardState, setWizardState] = useState<WizardState>(INITIAL_WIZARD_STATE);
  const [errors, setErrors] = useState<Partial<Record<JobCreateWizardErrorKey, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [coverFileName, setCoverFileName] = useState<string | null>(null);
  const [coverImageId, setCoverImageId] = useState<number | null>(null);

  const { data: questionBank } = useQuestionBankQuery();
  const questionsSeededRef = useRef(false);

  const { data: recruiters = [] } = useStaffUsersQuery(STAFF_ROLE.RECRUITER, canManageRecruiter);
  const recruiterOptions = recruiters.map(recruiter => ({
    id: recruiter.id,
    name: staffUserFullName(recruiter),
    selected: recruiter.id === wizardState.recruiter,
  }));

  // The request is only needed to hydrate an existing draft — the query stays disabled on fresh creates.
  const { data: draftRequest } = useJobRequestQuery(draftId ?? undefined);
  const { create, update, submit } = useJobRequestMutations();
  const { upload: uploadImage } = useImageMutations();
  const draftReqRef = useRef<number | null>(draftId);
  const hydratedRef = useRef(false);

  // Surface the TA Manager's revision comment while the HM edits a returned request.
  const needsRevisionAudit = draftRequest?.status === JOB_REQUEST_STATUS.REVISION_REQUESTED;
  const { data: auditEvents = [] } = useJobRequestAuditEventsQuery(draftId ?? undefined, needsRevisionAudit);
  const revisionComment = needsRevisionAudit
    ? (auditEvents.find(e => e.eventType === JOB_AUDIT_EVENT_TYPE.REVISION_REQUESTED)?.comment ?? null)
    : null;

  useEffect(() => {
    if (hydratedRef.current || !draftRequest) return;
    hydratedRef.current = true;
    // An existing draft already carries its own questions — don't re-seed from the bank.
    questionsSeededRef.current = true;

    setWizardState({
      title: draftRequest.title,
      description: draftRequest.description,
      department: draftRequest.department,
      employmentType: draftRequest.employmentType,
      reasonForHiring: draftRequest.reasonForHiring,
      yearsOfExperience: draftRequest.yearsOfExperience,
      numberOfOpenings: draftRequest.numberOfOpenings,
      urgency: draftRequest.urgency,
      budgetMin: draftRequest.budgetMin,
      budgetMax: draftRequest.budgetMax,
      recruiter: draftRequest.recruiter,
      recruitmentStrategy: draftRequest.recruitmentStrategy,
      referralRewardEnabled: draftRequest.referralRewardEnabled,
      postingVisibility: draftRequest.postingVisibility,
      hiringWorkflow: draftRequest.hiringWorkflow,
      confirmationEmail: draftRequest.confirmationEmail,
      displayPriority: draftRequest.displayPriority,
      applicationQuestions: draftRequest.applicationQuestions ?? [],
    });
    if (draftRequest.coverImage) {
      setCoverFileName(draftRequest.coverImage.split('/').pop() ?? null);
    }
  }, [draftRequest]);

  // On a fresh TA Manager create, pre-fill the question list from the default bank.
  useEffect(() => {
    if (questionsSeededRef.current || draftId || !showPostingSections || !questionBank) return;
    questionsSeededRef.current = true;
    const seeded: JobRequestQuestion[] = questionBank.results.map(question => ({
      label: question.label,
      fieldType: question.fieldType,
      requirement: question.isRequired ? 'MANDATORY' : null,
      order: question.order,
    }));
    setWizardState(s => ({ ...s, applicationQuestions: seeded }));
  }, [draftId, showPostingSections, questionBank]);

  const buildPayload = (state: WizardState) => ({
    title: state.title,
    description: state.description,
    department: state.department,
    employmentType: state.employmentType,
    reasonForHiring: state.reasonForHiring,
    yearsOfExperience: state.yearsOfExperience,
    numberOfOpenings: state.numberOfOpenings,
    urgency: state.urgency,
    ...(canManageBudget && { budgetMin: state.budgetMin, budgetMax: state.budgetMax }),
    ...(canManageRecruiter && { recruiter: state.recruiter, recruitmentStrategy: state.recruitmentStrategy }),
    ...(showPostingSections && {
      referralRewardEnabled: state.referralRewardEnabled,
      postingVisibility: state.postingVisibility,
      hiringWorkflow: state.hiringWorkflow,
      confirmationEmail: state.confirmationEmail,
      displayPriority: state.displayPriority,
      applicationQuestions: state.applicationQuestions.map((question, index) => ({
        label: question.label,
        fieldType: question.fieldType,
        requirement: question.requirement,
        order: index,
      })),
      ...(coverImageId !== null && { coverImage: coverImageId }),
    }),
    rounds: [],
    assessmentEnabled: false,
  });

  const persistDraft = async (state: WizardState): Promise<number> => {
    if (draftReqRef.current) {
      const updated = await update.mutateAsync({ id: draftReqRef.current, ...buildPayload(state) });
      return updated.id;
    }
    const created = await create.mutateAsync(buildPayload(state));
    draftReqRef.current = created.id;
    return created.id;
  };

  const handleTitleChange = (title: string) => {
    setWizardState(s => ({ ...s, title }));
    if (jobCreateFormSchema.shape.title.safeParse(title).success) {
      setErrors(prev => ({ ...prev, title: undefined }));
    }
  };

  const handleDescriptionChange = (description: string) => {
    setWizardState(s => ({ ...s, description }));
    if (jobCreateFormSchema.shape.description.safeParse(description).success) {
      setErrors(prev => ({ ...prev, description: undefined }));
    }
  };

  const handleDepartmentChange = (department: string) => {
    setWizardState(s => ({ ...s, department }));
    if (jobCreateFormSchema.shape.department.safeParse(department).success) {
      setErrors(prev => ({ ...prev, department: undefined }));
    }
  };

  const handleEmploymentTypeChange = (employmentType: EmploymentType) =>
    setWizardState(s => ({ ...s, employmentType }));

  const handleReasonForHiringChange = (reasonForHiring: ReasonForHiring) =>
    setWizardState(s => ({ ...s, reasonForHiring }));

  const handleYearsOfExperienceChange = (yearsOfExperience: string) => {
    setWizardState(s => ({ ...s, yearsOfExperience }));
    if (jobCreateFormSchema.shape.yearsOfExperience.safeParse(yearsOfExperience).success) {
      setErrors(prev => ({ ...prev, yearsOfExperience: undefined }));
    }
  };

  const handleOpeningsChange = (n: number) => {
    setWizardState(s => ({ ...s, numberOfOpenings: n }));
    if (jobCreateFormSchema.shape.numberOfOpenings.safeParse(n).success) {
      setErrors(prev => ({ ...prev, openings: undefined }));
    }
  };

  const handleUrgencyChange = (u: UrgencyLevel) => setWizardState(s => ({ ...s, urgency: u }));

  const handleBudgetMinChange = (budgetMin: number | null) => {
    setWizardState(s => ({ ...s, budgetMin }));
    setErrors(prev => ({ ...prev, budget: undefined }));
  };

  const handleBudgetMaxChange = (budgetMax: number | null) => {
    setWizardState(s => ({ ...s, budgetMax }));
    setErrors(prev => ({ ...prev, budget: undefined }));
  };

  const handleRecruiterChange = (recruiter: number) => {
    setWizardState(s => ({ ...s, recruiter }));
    setErrors(prev => ({ ...prev, recruiter: undefined }));
  };

  const handleRecruitmentStrategyChange = (recruitmentStrategy: string) => {
    setWizardState(s => ({ ...s, recruitmentStrategy }));
    setErrors(prev => ({ ...prev, strategy: undefined }));
  };

  const handleReferralRewardChange = (referralRewardEnabled: boolean) =>
    setWizardState(s => ({ ...s, referralRewardEnabled }));

  const handlePostingVisibilityChange = (postingVisibility: PostingVisibility) =>
    setWizardState(s => ({ ...s, postingVisibility }));

  const handleHiringWorkflowChange = (hiringWorkflow: HiringWorkflow) =>
    setWizardState(s => ({ ...s, hiringWorkflow }));

  const handleConfirmationEmailChange = (confirmationEmail: ConfirmationEmail) =>
    setWizardState(s => ({ ...s, confirmationEmail }));

  const handleDisplayPriorityChange = (displayPriority: number) =>
    setWizardState(s => ({ ...s, displayPriority: Number.isNaN(displayPriority) ? 1 : displayPriority }));

  const handleCoverFileChange = (file: File | null) => {
    if (!file) {
      setCoverFileName(null);
      setCoverImageId(null);
      return;
    }
    setCoverFileName(file.name);
    uploadImage.mutate(file, {
      onSuccess: image => setCoverImageId(image.id),
      onError: () => {
        toast.error(MESSAGES.JOB_CREATE.COVER_UPLOAD_ERROR);
        setCoverFileName(null);
      },
    });
  };

  // Toggling a requirement checkbox: clicking the active one clears it back to unmarked.
  const handleQuestionRequirementChange = (index: number, requirement: QuestionRequirement) =>
    setWizardState(s => ({
      ...s,
      applicationQuestions: s.applicationQuestions.map((question, i) =>
        i === index ? { ...question, requirement: question.requirement === requirement ? null : requirement } : question
      ),
    }));

  const handleAddCustomQuestion = (label: string) => {
    const trimmed = label.trim();
    if (!trimmed) return;
    setWizardState(s => ({
      ...s,
      applicationQuestions: [
        ...s.applicationQuestions,
        { label: trimmed, fieldType: 'TEXT', requirement: null, order: s.applicationQuestions.length },
      ],
    }));
  };

  const handleRemoveQuestion = (index: number) =>
    setWizardState(s => ({
      ...s,
      applicationQuestions: s.applicationQuestions.filter((_, i) => i !== index),
    }));

  const validate = (): boolean => {
    const result = jobCreateFormSchema.safeParse({
      title: wizardState.title,
      department: wizardState.department,
      numberOfOpenings: wizardState.numberOfOpenings,
      yearsOfExperience: wizardState.yearsOfExperience,
      description: wizardState.description,
    });
    const nextErrors: Partial<Record<JobCreateWizardErrorKey, string>> = {};
    for (const issue of result.error?.issues ?? []) {
      const key = issue.path[0];
      if (key === 'numberOfOpenings') {
        nextErrors.openings = issue.message;
        continue;
      }
      if (key === 'title' || key === 'department' || key === 'yearsOfExperience' || key === 'description') {
        nextErrors[key] = issue.message;
      }
    }
    if (canManageBudget) {
      const { budgetMin, budgetMax } = wizardState;
      if (budgetMin === null && budgetMax === null) {
        nextErrors.budget = MESSAGES.JOB_CREATE.BUDGET_REQUIRED;
      } else if (budgetMin !== null && budgetMax !== null && budgetMin > budgetMax) {
        nextErrors.budget = MESSAGES.JOB_CREATE.BUDGET_MIN_MAX;
      }
    }
    if (canManageRecruiter) {
      if (wizardState.recruiter === null) {
        nextErrors.recruiter = MESSAGES.TA_REVIEW.RECRUITER_REQUIRED;
      }
      if (!REGEX.NON_WHITESPACE.test(wizardState.recruitmentStrategy)) {
        nextErrors.strategy = MESSAGES.TA_REVIEW.STRATEGY_REQUIRED;
      }
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSaveDraft = async () => {
    if (!validate() || uploadImage.isPending) return;
    setSubmitting(true);
    try {
      await persistDraft(wizardState);
      toast.success(MESSAGES.JOB_CREATE.SAVE_DRAFT_SUCCESS);
      navigate(ROUTES.HM_REQUESTS);
    } catch (error) {
      toast.error(getApiErrorMessage(error, MESSAGES.JOB_CREATE.SAVE_DRAFT_ERROR));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async () => {
    if (!validate() || uploadImage.isPending) return;
    setSubmitting(true);
    try {
      const id = await persistDraft(wizardState);
      await submit.mutateAsync(id);
      toast.success(directApprove ? MESSAGES.JOB_CREATE.APPROVE_SUCCESS : MESSAGES.JOB_CREATE.SUBMIT_SUCCESS);
      navigate(ROUTES.HM_REQUESTS);
    } catch (error) {
      const fallback = directApprove ? MESSAGES.JOB_CREATE.APPROVE_ERROR : MESSAGES.JOB_CREATE.SUBMIT_ERROR;
      toast.error(getApiErrorMessage(error, fallback));
    } finally {
      setSubmitting(false);
    }
  };

  const handleBackToRequests = () => navigate(ROUTES.HM_REQUESTS);

  const handleSaveDraftClick = () => void handleSaveDraft();

  const handleSubmitClick = () => void handleSubmit();

  return {
    wizardState,
    errors,
    submitting,
    draftId,
    showRevisionBanner: needsRevisionAudit,
    revisionComment,
    canManageBudget,
    canManageRecruiter,
    showPostingSections,
    coverFileName,
    coverUploading: uploadImage.isPending,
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
    handleSaveDraftClick,
    handleSubmitClick,
    handleBackToRequests,
  };
}
