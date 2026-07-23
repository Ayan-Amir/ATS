export type JobAuditEventType =
  | 'CREATED'
  | 'SUBMITTED'
  | 'APPROVED'
  | 'REVISION_REQUESTED'
  | 'RESUBMITTED'
  | 'INTERVIEWER_REASSIGNED'
  | 'STAGE_TRANSITION'
  | 'SCORECARD_SUBMITTED'
  | 'CLOSED'
  | 'SNAPSHOT_TAKEN';

export interface JobAuditEvent {
  id: number;
  eventType: JobAuditEventType;
  actor: number | null;
  actorName: string | null;
  comment: string;
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  createdAt: string;
}
