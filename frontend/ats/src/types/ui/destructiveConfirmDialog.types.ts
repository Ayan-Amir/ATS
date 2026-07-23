export interface DestructiveConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  subjectName?: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
  isConfirmPending?: boolean;
}
