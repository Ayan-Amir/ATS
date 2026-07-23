import type { JSX } from 'react';

import { TableSkeleton } from '#/components/common/skeletons/TableSkeleton';
import { HM_OVERVIEW_TABLE_SKELETON_COLUMNS } from '#/constants';
import type { HMOverviewTableSkeletonProps } from '#/types/common/tableSkeleton.types';

export function HMOverviewTableSkeleton({ rowCount = 5 }: HMOverviewTableSkeletonProps): JSX.Element {
  return <TableSkeleton columns={HM_OVERVIEW_TABLE_SKELETON_COLUMNS} rowCount={rowCount} />;
}
