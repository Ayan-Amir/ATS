import type { JSX } from 'react';

import { Pencil } from 'lucide-react';

import { JobCardMarkdownDescription } from '#/components/markdown/JobCardMarkdownDescription';
import { Button } from '#/components/ui/Button';
import {
  DEPARTMENT_OPTIONS,
  EMPLOYMENT_TYPE_OPTIONS,
  JOB_CARD_DESCRIPTION_MODE,
  JOB_REQUEST_STATUS,
  JOB_REQUEST_STATUS_BADGE,
  JOB_REQUEST_URGENCY_BADGE,
  REASON_FOR_HIRING_OPTIONS,
} from '#/constants';
import type { JobDetailSummaryCardProps } from '#/types/hm/jobDetail.types';
import { formatYearsOfExperience } from '#/utils';

export function JobDetailSummaryCard({
  req,
  title,
  description,
  budgetLabel,
  openingsLabel,
  closureReasonLabel,
  onEdit,
  allowManagerEdit,
}: JobDetailSummaryCardProps): JSX.Element {
  const status = req?.status && JOB_REQUEST_STATUS_BADGE[req.status];
  const urgency = req?.urgency && JOB_REQUEST_URGENCY_BADGE[req.urgency];
  const isClosed = req?.status === JOB_REQUEST_STATUS.CLOSED;
  const canEdit =
    Boolean(onEdit) &&
    (req?.status === JOB_REQUEST_STATUS.DRAFT ||
      req?.status === JOB_REQUEST_STATUS.REVISION_REQUESTED ||
      (allowManagerEdit && req?.status === JOB_REQUEST_STATUS.PENDING_APPROVAL));

  const handleEditClick = () => onEdit?.();

  const departmentLabel = DEPARTMENT_OPTIONS.find(o => o.value === req?.department)?.label ?? req?.department;
  const employmentTypeLabel = EMPLOYMENT_TYPE_OPTIONS.find(o => o.value === req?.employmentType)?.label;
  const reasonForHiringLabel = REASON_FOR_HIRING_OPTIONS.find(o => o.value === req?.reasonForHiring)?.label;

  const detailFields = [
    { label: 'Department', value: departmentLabel },
    { label: 'Employment type', value: employmentTypeLabel },
    { label: 'Experience', value: req?.yearsOfExperience && formatYearsOfExperience(req.yearsOfExperience) },
    { label: 'Reason for hiring', value: reasonForHiringLabel },
  ].filter(field => field.value);

  return (
    <>
      <div className='flex items-start justify-between gap-3'>
        <h1 className='mt-1 text-[22px] font-semibold tracking-[-0.015em] text-ink'>{title}</h1>
        {canEdit && (
          <Button
            type='button'
            variant='outline'
            size='sm'
            onClick={handleEditClick}
            className='h-8 flex-none gap-1.5 rounded-lg border-line bg-cats-white px-3 text-xs text-ink shadow-none hover:bg-surface focus-visible:ring-red-ring'
          >
            <Pencil size={14} strokeWidth={2} />
            Edit
          </Button>
        )}
      </div>

      <div className='mt-2.5 flex flex-wrap items-center gap-2'>
        {status && (
          <span
            className={`inline-flex h-[22px] items-center gap-1.5 rounded-pill border px-2 font-sans text-xs ${status.bg} ${status.border} ${status.color}`}
          >
            {status?.dot && <span className={`size-1.5 rounded-full ${status.dot}`} />}
            {status?.label}
          </span>
        )}
        {urgency && (
          <span
            className={`inline-flex h-[22px] items-center rounded-pill border px-2 font-sans text-xs ${urgency.bg} ${urgency.border} ${urgency.color}`}
          >
            {urgency?.label}
          </span>
        )}
        <span className='text-xs text-ink-3'>{openingsLabel}</span>
        {budgetLabel && (
          <>
            <span className='text-xs text-ink-3'>·</span>
            <span className='font-sans text-xs text-ink-3'>{budgetLabel}</span>
          </>
        )}
      </div>

      {detailFields.length > 0 && (
        <div className='mt-3.5 grid grid-cols-2 gap-x-6 gap-y-2.5 border-y border-line-2 py-3.5 sm:grid-cols-4'>
          {detailFields.map(field => (
            <div key={field.label}>
              <p className='font-sans text-[11px] uppercase tracking-wide text-ink-3'>{field.label}</p>
              <p className='mt-0.5 font-sans text-[13px] text-ink'>{field.value}</p>
            </div>
          ))}
        </div>
      )}

      {description && (
        <JobCardMarkdownDescription
          mode={JOB_CARD_DESCRIPTION_MODE.RICH}
          description={description}
          className='mt-3.5 max-w-none text-[13.5px] leading-relaxed text-ink-2'
        />
      )}

      {isClosed && closureReasonLabel && (
        <p className='mt-1.5 text-xs text-ink-3'>
          Closure reason: <span className='font-medium text-ink'>{closureReasonLabel}</span>
        </p>
      )}
    </>
  );
}
