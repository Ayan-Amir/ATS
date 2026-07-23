export type TableSkeletonCellVariant = 'primaryWithMeta' | 'pill' | 'pillSmall' | 'text' | 'shortText' | 'action';

export interface TableSkeletonColumnConfig {
  key: string;
  header: string;
  cell: TableSkeletonCellVariant;
  align?: 'right';
}

export interface TableSkeletonProps {
  columns: readonly TableSkeletonColumnConfig[];
  rowCount?: number;
}

export interface HMOverviewTableSkeletonProps {
  rowCount?: number;
}
