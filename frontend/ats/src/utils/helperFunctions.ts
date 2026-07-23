/**
 * Helper Functions - add implementations as needed.
 *
 * Each block below describes the intended helper function, its parameters,
 * return value, example usage, and complexity notes. Keep implementations
 * small, well-tested, and documented.
 */

import dayjs from 'dayjs';

import {
  DATE_FORMAT,
  HM_JOB_REQUEST_LABEL,
  JOB_AUDIT_EVENT_TYPE,
  JOB_CREATE_QUERY,
  STAFF_ROLE,
  TA_APPROVAL_QUEUE_LABEL,
  TA_QUEUE_TAB,
  TYPE_OF,
  type TAQueueTab,
} from '#/constants/generic';
import { REGEX } from '#/constants/regex';
import { ROUTES } from '#/constants/routes';
import type { JobAuditEvent } from '#/types/jobs/jobAuditEvent.types';
import type { InterviewRound } from '#/types/jobs/jobRequest.types';
import type { RevisionHistoryEntry } from '#/types/jobs/revisionHistory.types';
import type { Paginated } from '#/types/services.types';

/**
 * Resolve a URL `tab` query value to a TA queue tab, defaulting to pending.
 * @example parseTAQueueTab('revision') // 'revision'
 * @example parseTAQueueTab('nope') // 'pending'
 */
export function parseTAQueueTab(value: string | null): TAQueueTab {
  const valid = Object.values(TA_QUEUE_TAB) as TAQueueTab[];
  return valid.includes(value as TAQueueTab) ? (value as TAQueueTab) : TA_QUEUE_TAB.PENDING;
}

/**
 * Two-letter initials from first and last name (first character of each, uppercased).
 * @param firstName - Given name
 * @param lastName - Family name
 * @returns Up to two uppercase letters; empty segments contribute nothing
 * @example initialsFromNames('Jane', 'Doe') // 'JD'
 */
export function initialsFromNames(firstName: string, lastName: string): string {
  return `${(firstName[0] ?? '').toUpperCase()}${(lastName[0] ?? '').toUpperCase()}`;
}

/**
 * Two-letter initials from a single display-name string (first letter of the
 * first and last words).
 * @example initialsFromFullName('Aisha Binte Rahman') // 'AR'
 */
export function initialsFromFullName(name: string): string {
  const words = name.split(/\s+/).filter(Boolean);
  return initialsFromNames(words[0] ?? '', words.length > 1 ? (words[words.length - 1] ?? '') : '');
}

/**
 * Display name for a staff directory user, falling back to email when the
 * account has no name set.
 * @example staffUserFullName({ firstName: 'Jane', lastName: 'Doe', email: 'j@x.co' }) // 'Jane Doe'
 */
export function staffUserFullName(user: { firstName: string; lastName: string; email: string }): string {
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ');
  return fullName || user.email;
}

/**
 * App shell header breadcrumb label for the current route pathname.
 * The requests area is labelled per role (HM: Job Request, TA: Approval Queue).
 * The create wizard doubles as the edit screen when opened with a draft query param.
 */
export function appLayoutBreadcrumbFromPathname(pathname: string, role?: string | null, search = ''): string {
  const requestsLabel = role === STAFF_ROLE.TA_MANAGER ? TA_APPROVAL_QUEUE_LABEL : HM_JOB_REQUEST_LABEL;
  if (pathname === ROUTES.JOB_CREATE || pathname.startsWith(`${ROUTES.JOB_CREATE}/`)) {
    const isEdit = new URLSearchParams(search).has(JOB_CREATE_QUERY.DRAFT);
    return `${requestsLabel} › ${isEdit ? 'Edit Request' : 'Create Request'}`;
  }
  if (pathname.startsWith(`${ROUTES.HM_REQUESTS}/`)) {
    return `${requestsLabel} › Details`;
  }
  if (pathname === ROUTES.HM_REQUESTS) {
    return requestsLabel;
  }
  if (pathname.startsWith(`${ROUTES.PIPELINES}/`)) {
    return 'Pipelines › Board';
  }
  if (pathname === ROUTES.PIPELINES) {
    return 'Pipelines';
  }
  if (pathname === ROUTES.RECRUITER_PERFORMANCE) {
    return 'Recruiter Performance';
  }
  if (pathname === ROUTES.QUESTION_BANK) {
    return 'Question Bank';
  }
  return 'Overview';
}

/**
 * Pipeline design summary for request detail (prototype: Applied → Screening → … → Offer).
 */
export function jobDetailRoundsSummary(rounds: InterviewRound[]): string {
  const middle =
    rounds.length === 0
      ? ''
      : rounds
          .slice()
          .sort((a, b) => a.order - b.order)
          .map(r => r.name || 'Interview round')
          .join(' → ');
  if (!middle) return 'Applied → Screening → Offer';
  return `Applied → Screening → ${middle} → Offer`;
}

/**
 * pluralizeYearsUnit
 * - Purpose: Return "year" or "years" based on a numeric years-of-experience value.
 */
export function pluralizeYearsUnit(value: string | number): string {
  return Number(value) === 1 ? 'year' : 'years';
}

/**
 * formatYearsOfExperience
 * - Purpose: Append a pluralized "year"/"years" unit to a numeric years-of-experience value.
 */
export function formatYearsOfExperience(value: string | number): string {
  return `${value} ${pluralizeYearsUnit(value)}`;
}

/**
 * formatDate
 * - Purpose: Format an ISO or Date value for display (e.g. Jul 9, 2026).
 */
export function formatDate(date: Date | string | number): string {
  return dayjs(date).format(DATE_FORMAT.MMM_D_YYYY);
}

/**
 * formatDateTime
 * - Purpose: Format an ISO or Date value with time for display (e.g. Jul 9, 2026 · 3:42 PM).
 */
export function formatDateTime(date: Date | string | number): string {
  return dayjs(date).format(DATE_FORMAT.MMM_D_YYYY_H_MM_A);
}

/**
 * buildRevisionHistory
 * - Purpose: Turn a request's audit events into numbered revision entries.
 *   Sequence counts from the oldest revision (Revision 1); the returned list
 *   is newest-first for display.
 * @example buildRevisionHistory(events) // [{ sequence: 2, … }, { sequence: 1, … }]
 */
export function buildRevisionHistory(events: JobAuditEvent[]): RevisionHistoryEntry[] {
  return events
    .filter(event => event.eventType === JOB_AUDIT_EVENT_TYPE.REVISION_REQUESTED)
    .sort((a, b) => dayjs(a.createdAt).valueOf() - dayjs(b.createdAt).valueOf())
    .map((event, index) => ({
      id: event.id,
      sequence: index + 1,
      comment: event.comment,
      requestedBy: event.actorName,
      requestedAt: formatDateTime(event.createdAt),
    }))
    .reverse();
}

/**
 * Number of whitespace-separated words in a string.
 * @example countWords('target senior engineers') // 3
 */
export function countWords(value: string): number {
  return value.split(/\s+/).filter(Boolean).length;
}

export function isUsableLinkParam(value: string): boolean {
  return value.length > 0 && !REGEX.LEADING_OR_TRAILING_WHITESPACE.test(value);
}

/** ponytail: module counter; resets on full page reload only */
let jobCreateLocalId = 0;

/**
 * Stable local keys for job-create wizard rounds before save.
 * @returns incrementing positive integer
 * @example nextJobCreateLocalId() // 1
 */
export function nextJobCreateLocalId(): number {
  jobCreateLocalId += 1;
  return jobCreateLocalId;
}

/**
 * Tailwind classes for the job-create stepper dot from current step index.
 */
export function jobCreateStepDotClass(currentStep: number, stepIndex: number): string {
  if (stepIndex < currentStep) return 'bg-ink text-white border-ink';
  if (stepIndex === currentStep) return 'bg-red text-white border-red';
  return 'bg-cats-white text-ink-4 border-line';
}

/**
 * Tailwind classes for the job-create stepper label from current step index.
 */
export function jobCreateStepLabelClass(currentStep: number, stepIndex: number): string {
  if (stepIndex < currentStep) return 'text-ink';
  if (stepIndex === currentStep) return 'text-red font-semibold';
  return 'text-ink-4';
}

export function buildActivationLinkParams(searchParams: URLSearchParams) {
  const email = searchParams.get('email') ?? '';
  const token = searchParams.get('token') ?? '';
  return {
    email,
    token,
    hasValidLinkParams: isUsableLinkParam(email) && isUsableLinkParam(token),
  };
}

/**
 * Page items for a 1-indexed pager: first, last, current ±1, with `'ellipsis'`
 * markers standing in for the gaps.
 * @example getPaginationRange(5, 10) // [1, 'ellipsis', 4, 5, 6, 'ellipsis', 10]
 */
export function getPaginationRange(page: number, pageCount: number): (number | 'ellipsis')[] {
  const pages = new Set<number>([1, pageCount, page, page - 1, page + 1]);
  const sorted = [...pages].filter(p => p >= 1 && p <= pageCount).sort((a, b) => a - b);

  const range: (number | 'ellipsis')[] = [];
  let previous = 0;
  for (const current of sorted) {
    if (current - previous > 1) range.push('ellipsis');
    range.push(current);
    previous = current;
  }
  return range;
}

export function getNextPageParamHelper<TData>(lastPage: TData, allPages: TData[], limit: number): number | undefined {
  if (Array.isArray(lastPage)) {
    return lastPage.length === limit ? allPages.length + 1 : undefined;
  }

  if (lastPage && typeof lastPage === TYPE_OF.OBJECT) {
    const pageObj = lastPage as Paginated;
    const data = pageObj.data ?? pageObj.items ?? pageObj.results;

    const hasNext =
      pageObj.hasNext !== undefined
        ? pageObj.hasNext
        : pageObj.total !== undefined
          ? allPages.length * limit < pageObj.total
          : Array.isArray(data) && data.length === limit;

    return hasNext ? allPages.length + 1 : undefined;
  }

  return undefined;
}
