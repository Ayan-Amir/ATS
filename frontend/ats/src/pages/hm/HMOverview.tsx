import type { JSX } from 'react';

import { ListPagination } from '#/components/common/ListPagination';
import { HMOverviewTableRow } from '#/components/hm/HMOverviewTableRow';
import { HMOverviewTableSkeleton } from '#/components/hm/HMOverviewTableSkeleton';
import { HM_OVERVIEW_TABLE_HEADERS, STAFF_ROLE, STAFF_ROLE_LABEL } from '#/constants';
import { useAuth } from '#/context';
import { useHMOverview } from '#/hooks/hm/useHMOverview';

export default function HMOverview(): JSX.Element {
  const { user } = useAuth();
  const {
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
  } = useHMOverview();
  const greetingName = user?.firstName ?? 'there';

  return (
    <div>
      <div className='relative mb-6 overflow-hidden rounded-[20px] bg-red-tint p-8'>
        <div className='pointer-events-none absolute -bottom-[200px] -right-[170px] size-[480px] rounded-full' />
        <p className='mb-2.5 inline-block font-sans text-xs font-medium uppercase tracking-[0.08em] text-ink-3'>
          {user?.role && (STAFF_ROLE_LABEL[user.role] ?? user.role)}
        </p>
        <h1 className='mb-2 text-[34px] font-bold leading-[1.1] tracking-[-0.02em] text-ink'>{`Welcome, ${greetingName}.`}</h1>
        <p className='mb-6 max-w-[55ch] text-sm leading-relaxed text-ink-2'>
          Track your requisitions from request to hire — all in one place.
        </p>

        <div className='grid w-fit grid-cols-3 gap-4'>
          <div className='w-[260px] rounded-2xl bg-cats-white p-5'>
            <p className='font-sans text-xs font-bold uppercase tracking-[0.06em] text-ink-4'>Pending approval</p>
            <div className='mt-2.5 flex items-baseline gap-2.5'>
              <span className='text-[34px] font-bold leading-none tracking-[-0.02em] text-ink'>
                {reqPending ? '—' : pendingCount}
              </span>
              <span className='text-sm text-warning'>With {STAFF_ROLE_LABEL[STAFF_ROLE.TA_MANAGER]}</span>
            </div>
          </div>
          <div className='w-[260px] rounded-2xl bg-cats-white p-5'>
            <p className='font-sans text-xs font-bold uppercase tracking-[0.06em] text-ink-4'>Needs revision</p>
            <div className='mt-2.5 flex items-baseline gap-2.5'>
              <span className='text-[34px] font-bold leading-none tracking-[-0.02em] text-ink'>
                {reqPending ? '—' : waitingCount}
              </span>
              <span className='text-sm text-red'>Action Needed</span>
            </div>
          </div>
          <div className='w-[260px] rounded-2xl bg-cats-white p-5'>
            <p className='font-sans text-xs font-bold uppercase tracking-[0.06em] text-ink-4'>Approved</p>
            <div className='mt-2.5 flex items-baseline gap-2.5'>
              <span className='text-[34px] font-bold leading-none tracking-[-0.02em] text-ink'>
                {reqPending ? '—' : activeCount}
              </span>
              <span className='text-sm text-success'>Live Postings</span>
            </div>
          </div>
        </div>
      </div>

      <p className='mb-2.5 text-sm font-semibold text-ink'>Active requisitions</p>
      <div
        className='overflow-hidden rounded-card border border-line bg-cats-white shadow-sh-1'
        aria-busy={tablePending}
      >
        {tablePending ? (
          <HMOverviewTableSkeleton />
        ) : tableRows?.length === 0 ? (
          <div className='py-12 text-center text-sm text-ink-4'>No active requisitions.</div>
        ) : (
          <table className='w-full border-collapse text-sm'>
            <thead>
              <tr>
                {HM_OVERVIEW_TABLE_HEADERS.map(header => (
                  <th
                    key={header}
                    className='border-b border-line bg-surface-2 px-4 py-3 text-left font-sans text-xs uppercase tracking-[0.06em] text-ink-3'
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tableRows?.map(req => (
                <HMOverviewTableRow key={req.id} req={req} onView={handleViewRequest} onEdit={handleEditRequest} />
              ))}
            </tbody>
          </table>
        )}
      </div>

      {!tablePending && (
        <ListPagination page={page} pageCount={pageCount} onPageChange={handlePageChange} className='mt-5' />
      )}
    </div>
  );
}
