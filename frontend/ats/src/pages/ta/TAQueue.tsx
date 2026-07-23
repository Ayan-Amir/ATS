import type { ChangeEvent, JSX } from 'react';

import { Plus, Search } from 'lucide-react';

import { DestructiveConfirmDialog } from '#/components/common/DestructiveConfirmDialog';
import { ListPagination } from '#/components/common/ListPagination';
import { HMRequestCard } from '#/components/hm/HMRequestCard';
import { TAQueueTabs } from '#/components/ta/TAQueueTabs';
import { Button } from '#/components/ui/Button';
import { Input } from '#/components/ui/Input';
import { TA_APPROVAL_QUEUE_LABEL } from '#/constants';
import { useTAQueue } from '#/hooks/ta/useTAQueue';

export default function TAQueue(): JSX.Element {
  const {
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
    isDeleteRequestOpen,
    deleteRequestJobCardName,
    isDeleteRequestPending,
    handleDeleteRequestOpenChange,
    handleDeleteRequestConfirm,
  } = useTAQueue();

  const handleSearchInputChange = (e: ChangeEvent<HTMLInputElement>) => handleSearchChange(e.target.value);

  return (
    <div>
      <div className='mb-4 flex items-center justify-between'>
        <div>
          <h1 className='text-[22px] font-semibold tracking-[-0.015em] text-ink'>{TA_APPROVAL_QUEUE_LABEL}</h1>
          <p className='mt-0.5 text-sm text-ink-3'>
            {isPending ? 'Loading…' : `${totalCount} request${totalCount !== 1 ? 's' : ''} shown`}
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

      <div className='mb-5 flex flex-wrap items-center justify-between gap-3'>
        <TAQueueTabs active={tab} onTabChange={handleTabChange} />
        <div className='relative'>
          <Search size={16} strokeWidth={2} className='absolute left-3 top-1/2 -translate-y-1/2 text-ink-4' />
          <Input
            value={search}
            onChange={handleSearchInputChange}
            placeholder='Search by job title'
            aria-label='Search requests by job title'
            className='h-9 w-[260px] pl-9'
          />
        </div>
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
              onResume={handleEditRequest}
              onDelete={handleDeleteRequest}
              allowManagerEdit
            />
          ))}
        </div>
      )}

      {!isPending && (
        <ListPagination page={page} pageCount={pageCount} onPageChange={handlePageChange} className='mt-6' />
      )}

      <DestructiveConfirmDialog
        open={isDeleteRequestOpen}
        onOpenChange={handleDeleteRequestOpenChange}
        subjectName={deleteRequestJobCardName}
        description='Are you sure you want to delete this job request?'
        confirmLabel='Delete'
        onConfirm={handleDeleteRequestConfirm}
        isConfirmPending={isDeleteRequestPending}
      />
    </div>
  );
}
