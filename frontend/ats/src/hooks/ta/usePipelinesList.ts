import { useState } from 'react';

import { generatePath, useNavigate } from 'react-router-dom';

import { PAGE_SIZE, PIPELINE_STATUS_IN, ROUTES } from '#/constants';
import { useJobRequestsPageQuery } from '#/data/jobs/queries/getJobRequests';

export function usePipelinesList() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);

  const { data: pageData, isPending } = useJobRequestsPageQuery({ page, statusIn: PIPELINE_STATUS_IN });

  const rows = pageData?.results ?? [];
  const totalCount = pageData?.count ?? 0;
  const pageCount = Math.ceil(totalCount / PAGE_SIZE);

  const handlePageChange = (next: number) => setPage(next);

  const handleOpenBoard = (id: number) => navigate(generatePath(ROUTES.PIPELINE_BOARD, { id }));

  return { rows, totalCount, page, pageCount, isPending, handlePageChange, handleOpenBoard };
}
