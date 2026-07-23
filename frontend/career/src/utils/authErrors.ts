import type { AxiosError } from 'axios';

import { TYPE_OF, isString } from '#/constants/generic';

export function getApiErrorMessage(error: unknown, fallback = 'Something went wrong. Try again.'): string {
  if (!error || typeof error !== TYPE_OF.OBJECT) return fallback;

  const axiosError = error as AxiosError<Record<string, unknown>>;
  const data = axiosError.response?.data;

  if (data && typeof data === TYPE_OF.OBJECT) {
    const detail = data.detail;
    if (isString(detail) && detail) return detail;

    for (const value of Object.values(data)) {
      if (Array.isArray(value) && isString(value[0])) return value[0];
      if (isString(value) && value) return value;
    }
  }

  if (axiosError.message) return axiosError.message;
  return fallback;
}
