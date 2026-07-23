import { useCallback, useState } from 'react';

import { createSearchParams, generatePath, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';

import {
  JOB_CREATE_QUERY,
  MESSAGES,
  PAGE_SIZE,
  ROUTES,
  TAB_PARAM,
  TA_QUEUE_TAB,
  TA_QUEUE_TAB_STATUS_IN,
  type TAQueueTab,
} from '#/constants';
import { useJobRequestMutations } from '#/data/jobs/mutations/jobRequestMutations';
import { useJobRequestsPageQuery } from '#/data/jobs/queries/getJobRequests';
import { useDebouncedValue } from '#/hooks';
import { parseTAQueueTab } from '#/utils';
import { getApiErrorMessage } from '#/utils/authErrors';

export function useTAQueue() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = parseTAQueueTab(searchParams.get(TAB_PARAM));
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search);
  const [requestIdToDelete, setRequestIdToDelete] = useState<number | null>(null);

  const { data: pageData, isPending } = useJobRequestsPageQuery({
    page,
    statusIn: TA_QUEUE_TAB_STATUS_IN[tab],
    search: debouncedSearch,
    mine: tab === TA_QUEUE_TAB.DRAFTS,
  });
  const { remove } = useJobRequestMutations();

  const visible = pageData?.results;
  const totalCount = pageData?.count ?? 0;
  const pageCount = Math.ceil(totalCount / PAGE_SIZE);

  const emptyMessageByTab: Record<TAQueueTab, string> = {
    [TA_QUEUE_TAB.PENDING]: 'No requests waiting on your review.',
    [TA_QUEUE_TAB.REVISION]: 'No requests waiting on hiring manager revisions.',
    [TA_QUEUE_TAB.PROCESSED]: 'No approved or closed roles yet.',
    [TA_QUEUE_TAB.DRAFTS]: 'No drafts yet — create a request to get started.',
  };
  const emptyMessage = debouncedSearch ? `No requests match "${debouncedSearch}".` : emptyMessageByTab[tab];

  const handleTabChange = useCallback(
    (next: TAQueueTab) => {
      setSearchParams(createSearchParams({ [TAB_PARAM]: next }), { replace: true });
      setPage(1);
    },
    [setSearchParams]
  );

  const handleSearchChange = (next: string) => {
    setSearch(next);
    setPage(1);
  };

  const handlePageChange = (next: number) => setPage(next);

  const handleNewRequestClick = () => navigate(ROUTES.JOB_CREATE);

  const handleViewRequest = (id: number) => navigate(generatePath(ROUTES.JOB_DETAIL, { id }));

  const handleEditRequest = (id: number) => navigate(`${ROUTES.JOB_CREATE}?${JOB_CREATE_QUERY.DRAFT}=${id}`);

  const handleDeleteRequest = (id: number) => setRequestIdToDelete(id);

  const handleDeleteRequestOpenChange = (open: boolean) => {
    if (!open) {
      setRequestIdToDelete(null);
    }
  };

  const handleDeleteRequestConfirm = () => {
    if (requestIdToDelete == null) return;
    remove.mutate(requestIdToDelete, {
      onSuccess: () => toast.success(MESSAGES.HM_REQUESTS.DELETE_SUCCESS),
      onError: error => toast.error(getApiErrorMessage(error, MESSAGES.HM_REQUESTS.DELETE_ERROR)),
      onSettled: () => setRequestIdToDelete(null),
    });
  };

  const requestToDelete = requestIdToDelete == null ? undefined : visible?.find(req => req.id === requestIdToDelete);
  const deleteRequestJobCardName = requestToDelete?.title ?? '';

  return {
    tab,
    search,
    visible,
    totalCount,
    page,
    pageCount,
    isPending,
    emptyMessage,
    handleTabChange,
    handleSearchChange,
    handlePageChange,
    handleNewRequestClick,
    handleViewRequest,
    handleEditRequest,
    handleDeleteRequest,
    isDeleteRequestOpen: requestIdToDelete != null,
    deleteRequestJobCardName,
    isDeleteRequestPending: remove.isPending,
    handleDeleteRequestOpenChange,
    handleDeleteRequestConfirm,
  };
}
