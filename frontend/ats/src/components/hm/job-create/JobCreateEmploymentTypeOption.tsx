import type { JSX } from 'react';

import { Button } from '#/components/ui/Button';
import type { JobCreateEmploymentTypeOptionProps } from '#/types/hm/jobCreateWizard.types';
import { cn } from '#/utils';

export function JobCreateEmploymentTypeOption({
  option,
  selected,
  onSelect,
}: JobCreateEmploymentTypeOptionProps): JSX.Element {
  const handleClick = () => onSelect(option.value);

  return (
    <Button
      type='button'
      variant='outline'
      onClick={handleClick}
      className={cn(
        'h-10 flex-1 text-sm focus-visible:ring-2 focus-visible:ring-red-ring',
        selected === option?.value
          ? 'border-sidebar-bg bg-sidebar-bg text-white hover:bg-sidebar-bg hover:text-white'
          : 'border-line bg-cats-white text-ink-2 hover:border-ink/30'
      )}
    >
      {option?.label}
    </Button>
  );
}
