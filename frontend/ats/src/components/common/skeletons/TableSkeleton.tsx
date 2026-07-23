import type { JSX } from 'react';

import { Skeleton } from '#/components/ui/Skeleton';
import type { TableSkeletonCellVariant, TableSkeletonProps } from '#/types/common/tableSkeleton.types';
import { cn } from '#/utils/utils';

const tableHeadClassName =
  'border-b border-line bg-surface-2 px-4 py-3 font-sans text-xs uppercase tracking-[0.06em] text-ink-3';
const tableCellClassName = 'border-b border-line-2 px-4 py-3';

const renderSkeletonCell = (variant: TableSkeletonCellVariant): JSX.Element => {
  switch (variant) {
    case 'primaryWithMeta':
      return (
        <>
          <Skeleton className='mb-2 h-4 w-40 max-w-full' />
          <Skeleton className='h-3 w-24 max-w-full' />
        </>
      );
    case 'pill':
      return <Skeleton className='h-6 w-28 rounded-pill' />;
    case 'pillSmall':
      return <Skeleton className='h-5 w-20 rounded-pill' />;
    case 'text':
      return <Skeleton className='h-4 w-24' />;
    case 'shortText':
      return <Skeleton className='h-4 w-8' />;
    case 'action':
      return <Skeleton className='ml-auto h-8 w-16 rounded-lg' />;
    default:
      return <Skeleton className='h-4 w-24' />;
  }
};

export function TableSkeleton({ columns, rowCount = 5 }: TableSkeletonProps): JSX.Element {
  return (
    <table className='w-full border-collapse text-sm'>
      <thead>
        <tr>
          {columns.map(column => (
            <th
              key={column.key}
              className={cn(tableHeadClassName, column.align === 'right' ? 'text-right' : 'text-left')}
            >
              {column.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: rowCount }, (_, rowIndex) => (
          <tr key={rowIndex}>
            {columns.map(column => (
              <td key={column.key} className={`${tableCellClassName}${column.align === 'right' ? ' text-right' : ''}`}>
                {renderSkeletonCell(column.cell)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
