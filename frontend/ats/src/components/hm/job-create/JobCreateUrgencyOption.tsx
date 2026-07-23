import type { JSX } from 'react';

import { Button } from '#/components/ui/Button';
import type { JobCreateUrgencyOptionProps } from '#/types/hm/jobCreateWizard.types';
import { cn } from '#/utils';

export function JobCreateUrgencyOption({ option, selected, onSelect }: JobCreateUrgencyOptionProps): JSX.Element {
  const handleClick = () => onSelect(option.value);

  return (
    <Button
      type='button'
      variant='outline'
      size='sm'
      onClick={handleClick}
      className={cn(
        'h-8 text-sm focus-visible:ring-2 focus-visible:ring-red-ring',
        selected === option?.value
          ? 'border-sidebar-bg bg-sidebar-bg text-white hover:bg-sidebar-bg hover:text-white'
          : 'border-line bg-cats-white text-ink-2 hover:border-ink/30'
      )}
    >
      {option?.label}
    </Button>
  );
}
