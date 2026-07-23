import type { JSX } from 'react';

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '#/components/ui/pagination';
import type { ListPaginationProps } from '#/types/common/pagination.types';
import { getPaginationRange } from '#/utils';

export function ListPagination({ page, pageCount, onPageChange, className }: ListPaginationProps): JSX.Element | null {
  if (pageCount <= 1) return null;

  const goTo = (next: number) => () => {
    if (next >= 1 && next <= pageCount && next !== page) onPageChange(next);
  };

  const range = getPaginationRange(page, pageCount);

  return (
    <Pagination className={className}>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious onClick={goTo(page - 1)} disabled={page <= 1} />
        </PaginationItem>

        {range.map((item, index) =>
          item === 'ellipsis' ? (
            // At most two ellipses; the preceding page number makes a stable key.
            <PaginationItem key={`ellipsis-${range[index - 1] ?? index}`}>
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={item}>
              <PaginationLink isActive={item === page} onClick={goTo(item)}>
                {item}
              </PaginationLink>
            </PaginationItem>
          )
        )}

        <PaginationItem>
          <PaginationNext onClick={goTo(page + 1)} disabled={page >= pageCount} />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
