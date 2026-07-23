import { useState } from 'react';

import { generatePath, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

import { HM_REQUEST_STATUS_FILTER_OPTIONS, JOB_CREATE_QUERY, MESSAGES, PAGE_SIZE, ROUTES } from '#/constants';
import { useJobRequestMutations } from '#/data/jobs/mutations/jobRequestMutations';
import { useJobRequestsPageQuery } from '#/data/jobs/queries/getJobRequests';
import { REQUEST_STATUS_FILTER_ALL, type RequestStatusFilter } from '#/types/jobs/jobRequest.types';
import { getApiErrorMessage } from '#/utils/authErrors';

export function useHMRequests() {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<RequestStatusFilter>(REQUEST_STATUS_FILTER_ALL);
  const [page, setPage] = useState(1);

  const listStatus = statusFilter === REQUEST_STATUS_FILTER_ALL ? undefined : statusFilter;
  const { data, isPending } = useJobRequestsPageQuery({ page, status: listStatus });
  const { remove } = useJobRequestMutations();
  const [draftIdToDelete, setDraftIdToDelete] = useState<number | null>(null);

  const visible = data?.results ?? [];
  const totalCount = data?.count ?? 0;
  const pageCount = Math.ceil(totalCount / PAGE_SIZE);

  const activeLabel = HM_REQUEST_STATUS_FILTER_OPTIONS.find(option => option.key === statusFilter)?.label ?? '';
  const emptyMessage =
    statusFilter === REQUEST_STATUS_FILTER_ALL ? 'No requests.' : `No ${activeLabel.toLowerCase()} requests.`;

  const handleNewRequestClick = () => navigate(ROUTES.JOB_CREATE);

  const handleStatusFilterChange = (status: RequestStatusFilter) => {
    setStatusFilter(status);
    setPage(1);
  };

  const handlePageChange = (next: number) => setPage(next);

  const handleViewRequest = (id: number) => navigate(generatePath(ROUTES.JOB_DETAIL, { id }));

  const handleResumeDraft = (id: number) => navigate(`${ROUTES.JOB_CREATE}?${JOB_CREATE_QUERY.DRAFT}=${id}`);

  const handleDeleteDraft = (id: number) => setDraftIdToDelete(id);

  const handleDeleteDraftOpenChange = (open: boolean) => {
    if (!open) {
      setDraftIdToDelete(null);
    }
  };

  const handleDeleteDraftConfirm = () => {
    if (draftIdToDelete == null) {
      return;
    }
    remove.mutate(draftIdToDelete, {
      onSuccess: () => toast.success(MESSAGES.HM_REQUESTS.DELETE_SUCCESS),
      onError: error => toast.error(getApiErrorMessage(error, MESSAGES.HM_REQUESTS.DELETE_ERROR)),
      onSettled: () => setDraftIdToDelete(null),
    });
  };

  const draftToDelete = draftIdToDelete == null ? undefined : visible.find(req => req.id === draftIdToDelete);
  const deleteDraftJobCardName = draftToDelete?.title ?? '';

  return {
    statusFilter,
    statusOptions: HM_REQUEST_STATUS_FILTER_OPTIONS,
    visible,
    totalCount,
    page,
    pageCount,
    isPending,
    emptyMessage,
    handleNewRequestClick,
    handleStatusFilterChange,
    handlePageChange,
    handleViewRequest,
    handleResumeDraft,
    handleDeleteDraft,
    isDeleteDraftOpen: draftIdToDelete != null,
    deleteDraftJobCardName,
    isDeleteDraftPending: remove.isPending,
    handleDeleteDraftOpenChange,
    handleDeleteDraftConfirm,
  };
}
