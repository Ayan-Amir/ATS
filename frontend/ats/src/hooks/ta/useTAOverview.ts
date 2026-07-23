import { useState } from 'react';

import { generatePath, useNavigate } from 'react-router-dom';

import { PAGE_SIZE, ROUTES, TA_OVERVIEW_STATUS_IN } from '#/constants';
import { useJobRequestStatsQuery, useJobRequestsPageQuery } from '#/data/jobs/queries/getJobRequests';

export function useTAOverview() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);

  const { data: stats, isPending: reqPending } = useJobRequestStatsQuery();
  const { data: tablePage, isPending: tablePending } = useJobRequestsPageQuery({
    page,
    statusIn: TA_OVERVIEW_STATUS_IN,
  });

  const pendingCount = stats?.pendingApproval ?? 0;
  const activeCount = (stats?.approved ?? 0) + (stats?.posted ?? 0);

  const tableRows = tablePage?.results ?? [];
  const pageCount = Math.ceil((tablePage?.count ?? 0) / PAGE_SIZE);

  const handlePageChange = (next: number) => setPage(next);

  const handleViewRequest = (id: number) => navigate(generatePath(ROUTES.JOB_DETAIL, { id }));

  return {
    reqPending,
    tablePending,
    pendingCount,
    activeCount,
    tableRows,
    page,
    pageCount,
    handlePageChange,
    handleViewRequest,
  };
}
