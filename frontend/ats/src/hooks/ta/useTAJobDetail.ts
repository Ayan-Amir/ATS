import { useEffect, useRef, useState } from 'react';

import { generatePath, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';

import {
  JOB_CLOSURE_REASON_LABEL,
  JOB_CREATE_QUERY,
  JOB_REQUEST_STATUS,
  MESSAGES,
  REGEX,
  ROUTES,
  STAFF_ROLE,
  TA_REVIEW_REVISION_MAX_LENGTH,
  TA_REVIEW_STRATEGY_MAX_LENGTH,
} from '#/constants';
import { useJobRequestMutations } from '#/data/jobs/mutations/jobRequestMutations';
import { useJobRequestQuery } from '#/data/jobs/queries/getJobRequest';
import { useJobRequestAuditEventsQuery } from '#/data/jobs/queries/getJobRequestAuditEvents';
import { useStaffUsersQuery } from '#/data/users/queries/getStaffUsers';
import type { TAApprovalErrorKey } from '#/types/ta/taApprovalPanel.types';
import { buildRevisionHistory, jobDetailRoundsSummary, staffUserFullName } from '#/utils';
import { getApiErrorMessage } from '#/utils/authErrors';

export function useTAJobDetail() {
  const navigate = useNavigate();
  const { id: idParam } = useParams();
  const id = idParam != null ? Number(idParam) : undefined;

  const { data: req, isPending, isError } = useJobRequestQuery(id);
  const { data: auditEvents = [] } = useJobRequestAuditEventsQuery(id, req != null);
  const { approve, requestRevision } = useJobRequestMutations();

  const revisionHistory = buildRevisionHistory(auditEvents);

  const showApprovalPanel = req?.status === JOB_REQUEST_STATUS.PENDING_APPROVAL;
  const needsRecruiterNames = showApprovalPanel || req?.recruiter != null;
  const { data: recruiters = [] } = useStaffUsersQuery(STAFF_ROLE.RECRUITER, needsRecruiterNames);

  const [recruiterId, setRecruiterId] = useState<number | null>(null);
  const [salaryMin, setSalaryMin] = useState('');
  const [salaryMax, setSalaryMax] = useState('');
  const [strategy, setStrategy] = useState('');
  const [revisionComment, setRevisionComment] = useState('');
  const [errors, setErrors] = useState<Partial<Record<TAApprovalErrorKey, string>>>({});

  // Seed the approval panel from values the HM/TA Manager already saved on the
  // request (recruiter, budget, strategy) so they aren't blank on review. Runs
  // once per request so it never clobbers the TA's in-progress edits.
  const hydratedRef = useRef(false);
  useEffect(() => {
    if (hydratedRef.current || !req) return;
    hydratedRef.current = true;
    setRecruiterId(req.recruiter);
    setSalaryMin(req.budgetMin != null ? String(req.budgetMin) : '');
    setSalaryMax(req.budgetMax != null ? String(req.budgetMax) : '');
    setStrategy(req.recruitmentStrategy);
  }, [req]);

  const title = req?.title ?? '';
  const description = req?.description ?? '';

  const budgetLabel = req?.budgetSalaryBand ? `PKR ${req.budgetSalaryBand} /month` : null;
  const openingsLabel = req
    ? `${req.numberOfOpenings} opening${req.numberOfOpenings !== 1 ? 's' : ''} · ${req.openingsFilled}/${req.numberOfOpenings} filled`
    : '';
  const roundsSummary = req ? jobDetailRoundsSummary(req.rounds) : '';
  const closureReasonLabel =
    req?.closureReason != null ? (JOB_CLOSURE_REASON_LABEL[req.closureReason] ?? req.closureReason) : null;
  const showAssessment = Boolean(req?.assessmentEnabled);

  const assignedRecruiter =
    req?.recruiter != null ? recruiters.find(recruiter => recruiter.id === req.recruiter) : undefined;
  const recruiterName = assignedRecruiter ? staffUserFullName(assignedRecruiter) : null;

  const recruiterOptions = recruiters.map(recruiter => ({
    id: recruiter.id,
    name: staffUserFullName(recruiter),
    selected: recruiter.id === recruiterId,
  }));

  // Pipeline stages are built at approval, so the board exists from `approved` on.
  const showPipelineCta =
    req?.status === JOB_REQUEST_STATUS.APPROVED ||
    req?.status === JOB_REQUEST_STATUS.POSTED ||
    req?.status === JOB_REQUEST_STATUS.CLOSED;
  const pipelineNotBuiltText =
    !req || showPipelineCta ? '' : 'The candidate pipeline is created once this request is approved.';

  const clearError = (key: TAApprovalErrorKey) => setErrors(prev => ({ ...prev, [key]: undefined }));

  const handleBackClick = () => navigate(ROUTES.HM_REQUESTS);

  const handleEditClick = () => {
    if (req) navigate(`${ROUTES.JOB_CREATE}?${JOB_CREATE_QUERY.DRAFT}=${req.id}`);
  };

  const handleOpenPipelineBoard = () => {
    if (req) navigate(generatePath(ROUTES.PIPELINE_BOARD, { id: req.id }));
  };

  const handleSelectRecruiter = (nextId: number) => {
    setRecruiterId(nextId);
    clearError('recruiter');
  };

  const handleSalaryMinChange = (value: string) => {
    if (!REGEX.DIGITS_ONLY_NO_LEADING_ZERO.test(value)) return;
    setSalaryMin(value);
    clearError('salary');
  };

  const handleSalaryMaxChange = (value: string) => {
    if (!REGEX.DIGITS_ONLY_NO_LEADING_ZERO.test(value)) return;
    setSalaryMax(value);
    clearError('salary');
  };

  const handleStrategyChange = (value: string) => {
    setStrategy(value);
    if (REGEX.NON_WHITESPACE.test(value) && value.length <= TA_REVIEW_STRATEGY_MAX_LENGTH) clearError('strategy');
  };

  const handleRevisionCommentChange = (value: string) => {
    setRevisionComment(value);
    if (value.length <= TA_REVIEW_REVISION_MAX_LENGTH) clearError('revision');
  };

  const handleApprove = () => {
    if (!req) return;
    const nextErrors: Partial<Record<TAApprovalErrorKey, string>> = {};
    if (recruiterId == null) nextErrors.recruiter = MESSAGES.TA_REVIEW.RECRUITER_REQUIRED;
    if (!salaryMin && !salaryMax) {
      nextErrors.salary = MESSAGES.TA_REVIEW.SALARY_REQUIRED;
    } else if (salaryMin && salaryMax && Number(salaryMin) > Number(salaryMax)) {
      nextErrors.salary = MESSAGES.TA_REVIEW.SALARY_MIN_MAX;
    }
    if (!REGEX.NON_WHITESPACE.test(strategy)) {
      nextErrors.strategy = MESSAGES.TA_REVIEW.STRATEGY_REQUIRED;
    } else if (strategy.length > TA_REVIEW_STRATEGY_MAX_LENGTH) {
      nextErrors.strategy = MESSAGES.TA_REVIEW.STRATEGY_MAX_LENGTH;
    }
    if (Object.values(nextErrors).some(Boolean)) {
      setErrors(nextErrors);
      return;
    }

    approve.mutate(
      {
        id: req.id,
        recruiter: recruiterId!,
        budgetSalaryBand: salaryMin && salaryMax ? `${salaryMin} - ${salaryMax}` : `${salaryMin || salaryMax}`,
        recruitmentStrategy: strategy,
      },
      {
        onSuccess: () => toast.success(MESSAGES.TA_REVIEW.APPROVE_SUCCESS),
        onError: error => toast.error(getApiErrorMessage(error, MESSAGES.TA_REVIEW.APPROVE_ERROR)),
      }
    );
  };

  const handleRequestRevision = () => {
    if (!req) return;
    if (!REGEX.NON_WHITESPACE.test(revisionComment)) {
      setErrors(prev => ({ ...prev, revision: MESSAGES.TA_REVIEW.REVISION_COMMENT_REQUIRED }));
      return;
    }
    if (revisionComment.length > TA_REVIEW_REVISION_MAX_LENGTH) {
      setErrors(prev => ({ ...prev, revision: MESSAGES.TA_REVIEW.REVISION_MAX_LENGTH }));
      return;
    }

    requestRevision.mutate(
      { id: req.id, comment: revisionComment },
      {
        onSuccess: () => {
          setRevisionComment('');
          toast.success(MESSAGES.TA_REVIEW.REVISION_SUCCESS);
        },
        onError: error => toast.error(getApiErrorMessage(error, MESSAGES.TA_REVIEW.REVISION_ERROR)),
      }
    );
  };

  return {
    req,
    title,
    description,
    budgetLabel,
    openingsLabel,
    roundsSummary,
    closureReasonLabel,
    showAssessment,
    assessmentDescription: req?.assessmentDescription ?? '',
    assessmentUrl: req?.assessmentUrl ?? '',
    assessmentInstructions: req?.assessmentInstructions ?? '',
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
    approving: approve.isPending,
    requestingRevision: requestRevision.isPending,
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
  };
}
