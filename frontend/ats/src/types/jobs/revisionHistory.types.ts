export interface RevisionHistoryEntry {
  id: number;
  sequence: number;
  comment: string;
  requestedBy: string | null;
  requestedAt: string;
}

export interface RevisionHistorySectionProps {
  entries: RevisionHistoryEntry[];
}
