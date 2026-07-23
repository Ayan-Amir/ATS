export interface CandidateUser {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: string | null;
  permissions: string[];
}

export interface ApiDetailResponse {
  detail?: string;
}
