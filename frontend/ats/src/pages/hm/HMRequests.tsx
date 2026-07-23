import type { JSX } from 'react';

import { Plus } from 'lucide-react';

import { DestructiveConfirmDialog } from '#/components/common/DestructiveConfirmDialog';
import { ListPagination } from '#/components/common/ListPagination';
import { HMRequestCard } from '#/components/hm/HMRequestCard';
import { HMRequestsStatusFilter } from '#/components/hm/HMRequestsStatusFilter';
import { Button } from '#/components/ui/Button';
import { HM_JOB_REQUEST_LABEL } from '#/constants';
import { useHMRequests } from '#/hooks/hm/useHMRequests';

export default function HMRequests(): JSX.Element {
  const {
    statusFilter,
    statusOptions,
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
    isDeleteDraftOpen,
    deleteDraftJobCardName,
    isDeleteDraftPending,
    handleDeleteDraftOpenChange,
    handleDeleteDraftConfirm,
  } = useHMRequests();

  return (
    <div>
      <div className='mb-4 flex items-center justify-between'>
        <div>
          <h1 className='text-[22px] font-semibold tracking-[-0.015em] text-ink'>{HM_JOB_REQUEST_LABEL}</h1>
          <p className='mt-0.5 text-sm text-ink-3'>
            {isPending ? 'Loading…' : `${totalCount} request${totalCount !== 1 ? 's' : ''} total`}
          </p>
        </div>
        <Button
          type='button'
          onClick={handleNewRequestClick}
          className='h-10 gap-2 border-red bg-red px-4 text-white hover:bg-red-press focus-visible:ring-red-ring'
        >
          <Plus size={16} strokeWidth={2} />
          Create request
        </Button>
      </div>

      <div className='mb-5'>
        <HMRequestsStatusFilter value={statusFilter} options={statusOptions} onValueChange={handleStatusFilterChange} />
      </div>

      {isPending ? (
        <div className='py-12 text-center text-sm text-ink-4'>Loading…</div>
      ) : visible?.length === 0 ? (
        <div className='w-full rounded-card border border-dashed border-line-2 py-8 text-center text-sm text-ink-4'>
          {emptyMessage}
        </div>
      ) : (
        <div className='grid grid-cols-[repeat(auto-fill,minmax(340px,1fr))] gap-5'>
          {visible?.map(req => (
            <HMRequestCard
              key={req.id}
              req={req}
              onView={handleViewRequest}
              onResume={handleResumeDraft}
              onDelete={handleDeleteDraft}
            />
          ))}
        </div>
      )}

      {!isPending && (
        <ListPagination page={page} pageCount={pageCount} onPageChange={handlePageChange} className='mt-6' />
      )}

      <DestructiveConfirmDialog
        open={isDeleteDraftOpen}
        onOpenChange={handleDeleteDraftOpenChange}
        subjectName={deleteDraftJobCardName}
        description='Are you sure you want to delete this job request?'
        confirmLabel='Delete'
        onConfirm={handleDeleteDraftConfirm}
        isConfirmPending={isDeleteDraftPending}
      />
    </div>
  );
}
