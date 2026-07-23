import axios, { type InternalAxiosRequestConfig } from 'axios';
import * as caseConverter from 'change-object-case';

import { HTTP_STATUS, apiEndpoints } from '#/constants';
import { TYPE_OF } from '#/constants/generic';
import env from '#env';

const options = { recursive: true, arrayRecursive: true };

type AuthAxiosRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
  _isAuthRefresh?: boolean;
};

let refreshPromise: Promise<void> | null = null;

const axiosInstance = axios.create({
  baseURL: env.NEXT_PUBLIC_BACKEND_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

function refreshSessionOnce(): Promise<void> {
  if (!refreshPromise) {
    refreshPromise = axiosInstance
      .post(apiEndpoints.AUTH_REFRESH, undefined, { _isAuthRefresh: true } as AuthAxiosRequestConfig)
      .then(() => undefined)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

axiosInstance.interceptors.request.use(config => {
  if (!(config?.data instanceof FormData)) {
    const caseConvertedData = caseConverter.snakeKeys(config?.data, options);
    config.data = caseConvertedData;
  }

  const caseConvertedParams = caseConverter.snakeKeys(config.params, options);
  config.params = caseConvertedParams;

  return config;
});

axiosInstance.interceptors.response.use(
  response => {
    if (response.data && typeof response.data === TYPE_OF.OBJECT) {
      response.data = caseConverter.camelKeys(response.data, options);
    }
    return response;
  },
  async error => {
    if (error.response?.data && typeof error.response.data === TYPE_OF.OBJECT) {
      error.response.data = caseConverter.camelKeys(error.response.data, options);
    }

    const originalRequest = error.config as AuthAxiosRequestConfig | undefined;
    const status = error.response?.status;
    const isRefreshCall = Boolean(originalRequest?._isAuthRefresh);

    if (status === HTTP_STATUS.UNAUTHORIZED && originalRequest && !originalRequest._retry && !isRefreshCall) {
      originalRequest._retry = true;
      try {
        await refreshSessionOnce();
        return axiosInstance(originalRequest);
      } catch {
        // fall through
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
