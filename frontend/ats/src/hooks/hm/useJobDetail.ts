import { useNavigate, useParams } from 'react-router-dom';

import {
  JOB_AUDIT_EVENT_TYPE,
  JOB_CLOSURE_REASON_LABEL,
  JOB_CREATE_QUERY,
  JOB_REQUEST_STATUS,
  ROUTES,
} from '#/constants';
import { useJobRequestQuery } from '#/data/jobs/queries/getJobRequest';
import { useJobRequestAuditEventsQuery } from '#/data/jobs/queries/getJobRequestAuditEvents';
import { buildRevisionHistory, jobDetailRoundsSummary } from '#/utils';

export function useJobDetail() {
  const navigate = useNavigate();
  const { id: idParam } = useParams();
  const id = idParam != null ? Number(idParam) : undefined;

  const { data: req, isPending, isError } = useJobRequestQuery(id);

  // Revision history stays visible for the whole request lifecycle, so the
  // audit trail is fetched regardless of status.
  const { data: auditEvents = [] } = useJobRequestAuditEventsQuery(id, req != null);

  const title = req?.title ?? '';
  const description = req?.description ?? '';

  const revisionComment =
    auditEvents.find(e => e.eventType === JOB_AUDIT_EVENT_TYPE.REVISION_REQUESTED)?.comment ?? null;
  const revisionHistory = buildRevisionHistory(auditEvents);

  const budgetLabel = req?.budgetSalaryBand ? `PKR ${req.budgetSalaryBand} /month` : null;
  const openingsLabel = req
    ? `${req.numberOfOpenings} opening${req.numberOfOpenings !== 1 ? 's' : ''} · ${req.openingsFilled}/${req.numberOfOpenings} filled`
    : '';

  const roundsSummary = req ? jobDetailRoundsSummary(req.rounds) : '';

  const showRevisionBanner = req?.status === JOB_REQUEST_STATUS.REVISION_REQUESTED;
  const showAssessment = Boolean(req?.assessmentEnabled);
  const showPipelineCta = req?.status === JOB_REQUEST_STATUS.POSTED;

  const pipelineNotBuiltText = (() => {
    if (!req || showPipelineCta) return '';
    if (req.status === JOB_REQUEST_STATUS.APPROVED) {
      return 'Approved — this role is now live on the Career page.';
    }
    if (req.status === JOB_REQUEST_STATUS.CLOSED) {
      return 'This role is closed. Pipeline history is read-only.';
    }
    return 'Candidate pipeline unlocks after this request is approved and posted.';
  })();

  const closureReasonLabel =
    req?.closureReason != null ? (JOB_CLOSURE_REASON_LABEL[req.closureReason] ?? req.closureReason) : null;

  const handleBackClick = () => navigate(ROUTES.HM_REQUESTS);

  const handleEditResubmitClick = () => {
    if (!req) return;
    navigate(`${ROUTES.JOB_CREATE}?${JOB_CREATE_QUERY.DRAFT}=${req.id}`);
  };

  return {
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
    assessmentDescription: req?.assessmentDescription ?? '',
    assessmentUrl: req?.assessmentUrl ?? '',
    assessmentInstructions: req?.assessmentInstructions ?? '',
    showPipelineCta,
    pipelineNotBuiltText,
    closureReasonLabel,
    isPending,
    isError,
    handleBackClick,
    handleEditResubmitClick,
  };
}
