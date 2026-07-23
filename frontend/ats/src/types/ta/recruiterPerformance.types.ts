export interface RecruiterPerformanceTableRowProps {
  row: RecruiterPerformanceRow;
}

/** Row from `jobs/requests/recruiter-performance/`. */
export interface RecruiterPerformanceRow {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  activeCount: number;
  closedHiredCount: number;
  candidateCount: number;
  openingsFilled: number;
  openingsTotal: number;
}
