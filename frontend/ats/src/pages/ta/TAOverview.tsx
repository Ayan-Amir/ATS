import type { JSX } from 'react';

import { ListPagination } from '#/components/common/ListPagination';
import { HMOverviewTableRow } from '#/components/hm/HMOverviewTableRow';
import { HMOverviewTableSkeleton } from '#/components/hm/HMOverviewTableSkeleton';
import { HM_OVERVIEW_TABLE_HEADERS, STAFF_ROLE_LABEL } from '#/constants';
import { useAuth } from '#/context';
import { useTAOverview } from '#/hooks/ta/useTAOverview';

export default function TAOverview(): JSX.Element {
  const { user } = useAuth();
  const {
    reqPending,
    tablePending,
    pendingCount,
    activeCount,
    tableRows,
    page,
    pageCount,
    handlePageChange,
    handleViewRequest,
  } = useTAOverview();
  const greetingName = user?.firstName ?? 'there';

  return (
    <div>
      <div className='relative mb-6 overflow-hidden rounded-[20px] bg-red-tint p-8'>
        <p className='mb-2.5 inline-block font-sans text-xs font-medium uppercase tracking-[0.08em] text-ink-3'>
          {user?.role && (STAFF_ROLE_LABEL[user.role] ?? user.role)}
        </p>
        <h1 className='mb-2 text-[34px] font-bold leading-[1.1] tracking-[-0.02em] text-ink'>{`Welcome, ${greetingName}.`}</h1>
        <p className='mb-6 max-w-[55ch] text-sm leading-relaxed text-ink-2'>
          Review incoming requests, approve and assign recruiters, and keep an eye on active roles.
        </p>

        <div className='grid w-fit grid-cols-2 gap-4'>
          <div className='w-[260px] rounded-2xl bg-cats-white p-5'>
            <p className='font-sans text-xs font-bold uppercase tracking-[0.06em] text-ink-4'>Pending approval</p>
            <div className='mt-2.5 flex items-baseline gap-2.5'>
              <span className='text-[34px] font-bold leading-none tracking-[-0.02em] text-ink'>
                {reqPending ? '—' : pendingCount}
              </span>
              <span className='text-sm text-warning'>Needs review</span>
            </div>
          </div>
          <div className='w-[260px] rounded-2xl bg-cats-white p-5'>
            <p className='font-sans text-xs font-bold uppercase tracking-[0.06em] text-ink-4'>Active jobs</p>
            <div className='mt-2.5 flex items-baseline gap-2.5'>
              <span className='text-[34px] font-bold leading-none tracking-[-0.02em] text-ink'>
                {reqPending ? '—' : activeCount}
              </span>
              <span className='text-sm text-success'>Approved / posted</span>
            </div>
          </div>
        </div>
      </div>

      <p className='mb-2.5 text-sm font-semibold text-ink'>Approval queue</p>
      <div
        className='overflow-hidden rounded-card border border-line bg-cats-white shadow-sh-1'
        aria-busy={tablePending}
      >
        {tablePending ? (
          <HMOverviewTableSkeleton />
        ) : tableRows?.length === 0 ? (
          <div className='py-12 text-center text-sm text-ink-4'>Nothing in flight right now.</div>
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
                <HMOverviewTableRow key={req.id} req={req} onView={handleViewRequest} />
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
