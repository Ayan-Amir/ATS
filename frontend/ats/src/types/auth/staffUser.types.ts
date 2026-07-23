export interface StaffUser {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: string | null;
  permissions: string[];
}

export type StaffGoogleLoginPayload = {
  accessToken: string;
};

export interface ApiDetailResponse {
  detail?: string;
}
