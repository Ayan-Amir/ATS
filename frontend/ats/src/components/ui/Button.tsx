import { Slot } from '@radix-ui/react-slot';

import { buttonVariants } from '#/components/ui/buttonVariants';
import type { ButtonProps } from '#/types/ui/button.types';
import { cn } from '#/utils/utils';

function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : 'button';

  return <Comp data-slot='button' className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { Button, buttonVariants };
export type { ButtonProps } from '#/types/ui/button.types';
