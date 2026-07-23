import { useQuery } from '@tanstack/react-query';

import { apiEndpoints } from '#/constants/apiEndpoints';
import { GET } from '#/constants/generic';
import { QUERY_KEY } from '#/constants/queryKeys';
import { performRequest } from '#/services/apiClient';
import type { PaginatedResponse } from '#/types/common/pagination.types';
import type { ApplicationQuestion } from '#/types/jobs';

async function fetchQuestionBank(): Promise<PaginatedResponse<ApplicationQuestion>> {
  return performRequest<PaginatedResponse<ApplicationQuestion>>({
    method: GET,
    url: apiEndpoints.QUESTION_BANK,
  });
}

export function useQuestionBankQuery() {
  return useQuery({
    queryKey: [QUERY_KEY.QUESTION_BANK],
    queryFn: fetchQuestionBank,
  });
}
