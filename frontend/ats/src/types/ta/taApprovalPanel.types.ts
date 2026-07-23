export type TAApprovalErrorKey = 'recruiter' | 'salary' | 'strategy' | 'revision';

export interface TARecruiterOption {
  id: number;
  name: string;
  selected: boolean;
}

export interface TAApprovalPanelProps {
  recruiterOptions: TARecruiterOption[];
  salaryMin: string;
  salaryMax: string;
  strategy: string;
  revisionComment: string;
  errors: Partial<Record<TAApprovalErrorKey, string>>;
  approving: boolean;
  requestingRevision: boolean;
  onSelectRecruiter: (id: number) => void;
  onSalaryMinChange: (value: string) => void;
  onSalaryMaxChange: (value: string) => void;
  onStrategyChange: (value: string) => void;
  onRevisionCommentChange: (value: string) => void;
  onApprove: () => void;
  onRequestRevision: () => void;
}
