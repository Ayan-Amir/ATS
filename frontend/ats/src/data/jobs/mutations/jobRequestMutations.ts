import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiEndpoints } from '#/constants/apiEndpoints';
import { DELETE, PATCH, POST } from '#/constants/generic';
import { QUERY_KEY } from '#/constants/queryKeys';
import { performRequest } from '#/services/apiClient';
import type {
  ApproveJobRequestPayload,
  CreateJobRequestPayload,
  RequestRevisionPayload,
  UpdateJobRequestPayload,
} from '#/types/jobs/jobRequest.api.types';
import type { JobOpeningRequest } from '#/types/jobs/jobRequest.types';

export function useJobRequestMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: [QUERY_KEY.JOB_REQUESTS] });
    void qc.invalidateQueries({ queryKey: [QUERY_KEY.JOB_REQUEST] });
    void qc.invalidateQueries({ queryKey: [QUERY_KEY.JOB_REQUEST_AUDIT_EVENTS] });
  };

  const create = useMutation({
    mutationFn: (payload: CreateJobRequestPayload) =>
      performRequest<JobOpeningRequest, Record<string, unknown>>({
        method: POST,
        url: apiEndpoints.JOB_REQUESTS,
        payload: payload as unknown as Record<string, unknown>,
      }),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({ id, ...payload }: UpdateJobRequestPayload & { id: number }) =>
      performRequest<JobOpeningRequest, Record<string, unknown>>({
        method: PATCH,
        url: apiEndpoints.JOB_REQUEST(id),
        payload: payload as unknown as Record<string, unknown>,
      }),
    onSuccess: invalidate,
  });

  const submit = useMutation({
    mutationFn: (id: number) =>
      performRequest<JobOpeningRequest>({ method: POST, url: apiEndpoints.JOB_REQUEST_SUBMIT(id) }),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: number) => performRequest<void>({ method: DELETE, url: apiEndpoints.JOB_REQUEST(id) }),
    onSuccess: invalidate,
  });

  const approve = useMutation({
    mutationFn: ({ id, ...payload }: ApproveJobRequestPayload & { id: number }) =>
      performRequest<JobOpeningRequest, Record<string, unknown>>({
        method: POST,
        url: apiEndpoints.JOB_REQUEST_APPROVE(id),
        payload: payload as unknown as Record<string, unknown>,
      }),
    onSuccess: invalidate,
  });

  const requestRevision = useMutation({
    mutationFn: ({ id, ...payload }: RequestRevisionPayload & { id: number }) =>
      performRequest<JobOpeningRequest, Record<string, unknown>>({
        method: POST,
        url: apiEndpoints.JOB_REQUEST_REQUEST_REVISION(id),
        payload: payload as unknown as Record<string, unknown>,
      }),
    onSuccess: invalidate,
  });

  return { create, update, submit, remove, approve, requestRevision };
}
