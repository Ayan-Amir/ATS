import type { JSX } from 'react';

import { TriangleAlert } from 'lucide-react';

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '#/components/ui/alert-dialog';
import { Button } from '#/components/ui/Button';
import type { DestructiveConfirmDialogProps } from '#/types/ui/destructiveConfirmDialog.types';

export function DestructiveConfirmDialog({
  open,
  onOpenChange,
  title,
  subjectName,
  description,
  confirmLabel,
  onConfirm,
  isConfirmPending = false,
}: DestructiveConfirmDialogProps): JSX.Element {
  const heading = subjectName ?? title;

  const handleConfirmClick = () => {
    onConfirm();
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className='max-w-[400px]'>
        <AlertDialogHeader className='items-center gap-2 text-center'>
          <div
            className='mb-2 flex size-12 items-center justify-center rounded-[10px] bg-danger-tint text-danger'
            aria-hidden
          >
            <TriangleAlert className='size-6' strokeWidth={1.5} />
          </div>
          {heading ? <AlertDialogTitle className='text-xl'>{heading}</AlertDialogTitle> : null}
          <AlertDialogDescription className='text-base leading-relaxed'>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel type='button' disabled={isConfirmPending}>
            Cancel
          </AlertDialogCancel>
          <Button
            type='button'
            className='border-danger bg-danger text-white hover:bg-danger-press focus-visible:ring-danger-ring'
            onClick={handleConfirmClick}
            disabled={isConfirmPending}
          >
            {isConfirmPending ? 'Deleting…' : confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
