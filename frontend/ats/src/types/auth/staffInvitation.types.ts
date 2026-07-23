export type StaffInvitationAcceptPayload = {
  token: string;
  email: string;
};

export interface StaffInvitationMutationOptions {
  onAcceptSuccess?: () => void;
  onAcceptError?: (error: unknown) => void;
}

export type StaffInvitationAcceptStatus = 'pending' | 'success' | 'error' | 'invalid';

export interface UseAcceptStaffInvitationResult {
  status: StaffInvitationAcceptStatus;
  message: string;
  handleContinueToLogin: () => void;
}
