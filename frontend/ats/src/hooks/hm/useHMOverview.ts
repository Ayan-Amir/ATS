import { useState } from 'react';

import { generatePath, useNavigate } from 'react-router-dom';

import { JOB_CREATE_QUERY, PAGE_SIZE, ROUTES } from '#/constants';
import { useJobRequestStatsQuery, useJobRequestsPageQuery } from '#/data/jobs/queries/getJobRequests';

export function useHMOverview() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);

  const { data: stats, isPending: reqPending } = useJobRequestStatsQuery();
  const { data: tablePage, isPending: tablePending } = useJobRequestsPageQuery({ page });

  const pendingCount = stats?.pendingApproval ?? 0;
  const waitingCount = stats?.revisionRequested ?? 0;
  const activeCount = (stats?.approved ?? 0) + (stats?.posted ?? 0);

  const tableRows = tablePage?.results ?? [];
  const pageCount = Math.ceil((tablePage?.count ?? 0) / PAGE_SIZE);

  const handlePageChange = (next: number) => setPage(next);

  const handleViewRequest = (id: number) => navigate(generatePath(ROUTES.JOB_DETAIL, { id }));

  const handleEditRequest = (id: number) => navigate(`${ROUTES.JOB_CREATE}?${JOB_CREATE_QUERY.DRAFT}=${id}`);

  return {
    reqPending,
    tablePending,
    pendingCount,
    waitingCount,
    activeCount,
    tableRows,
    page,
    pageCount,
    handlePageChange,
    handleViewRequest,
    handleEditRequest,
  };
}
