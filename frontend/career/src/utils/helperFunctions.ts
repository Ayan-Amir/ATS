/**
 * Helper Functions - add implementations as needed.
 *
 * Each block below describes the intended helper function, its parameters,
 * return value, example usage, and complexity notes. Keep implementations
 * small, well-tested, and documented.
 */

/**
 * formatDate
 * - Purpose: Format a Date to a localized string or custom format.
 * - Params:
 *   - date: Date | string | number
 *   - options?: { locale?: string; timeZone?: string; options?: Intl.DateTimeFormatOptions }
 * - Returns: formatted string
 * - Example: formatDate(new Date(), { locale: 'en-US' })
 * - Complexity: O(1)
 */

import dayjs from 'dayjs';

import { TYPE_OF } from '#/constants/generic';
import type { Paginated } from '#/types/services.types';

const POSTED_DATE_FORMAT = 'MMM D';

/**
 * jobCardDisplayTitle
 * - Purpose: Display title for a job posting, with a friendly fallback when
 *   the job card content is missing.
 * @example jobCardDisplayTitle(undefined) // 'Untitled job (details unavailable)'
 */
export function jobCardDisplayTitle(card: { title: string } | undefined | null): string {
  return card?.title ?? 'Untitled job (details unavailable)';
}

export function formatPostedDate(date: Date | string | number): string {
  return dayjs(date).format(POSTED_DATE_FORMAT);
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
