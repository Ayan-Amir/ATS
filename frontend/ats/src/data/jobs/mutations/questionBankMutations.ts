import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiEndpoints } from '#/constants/apiEndpoints';
import { DELETE, PATCH, POST } from '#/constants/generic';
import { QUERY_KEY } from '#/constants/queryKeys';
import { performRequest } from '#/services/apiClient';
import type {
  ApplicationQuestion,
  CreateApplicationQuestionPayload,
  UpdateApplicationQuestionPayload,
} from '#/types/jobs';

export function useQuestionBankMutations() {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: [QUERY_KEY.QUESTION_BANK] });

  const create = useMutation({
    mutationFn: (payload: CreateApplicationQuestionPayload) =>
      performRequest<ApplicationQuestion, Record<string, unknown>>({
        method: POST,
        url: apiEndpoints.QUESTION_BANK,
        payload: payload as unknown as Record<string, unknown>,
      }),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({ id, ...payload }: UpdateApplicationQuestionPayload) =>
      performRequest<ApplicationQuestion, Record<string, unknown>>({
        method: PATCH,
        url: apiEndpoints.QUESTION_BANK_ITEM(id),
        payload: payload as unknown as Record<string, unknown>,
      }),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: number) => performRequest<void>({ method: DELETE, url: apiEndpoints.QUESTION_BANK_ITEM(id) }),
    onSuccess: invalidate,
  });

  return { create, update, remove };
}
