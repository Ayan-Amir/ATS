import * as React from 'react';

import { cn } from '#/utils/utils';

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<'input'>>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      ref={ref}
      data-slot='input'
      className={cn(
        'flex h-9 w-full rounded-btn border border-line bg-white px-3 font-sans text-sm text-ink transition-[border-color,box-shadow]',
        'placeholder:text-ink-4',
        'hover:border-line-2',
        'focus:border-red focus:outline-none focus-visible:ring-2 focus-visible:ring-red-ring',
        'disabled:cursor-not-allowed disabled:bg-surface disabled:text-ink-4',
        'aria-invalid:border-danger aria-invalid:focus:border-danger aria-invalid:focus-visible:ring-danger-ring',
        className
      )}
      {...props}
    />
  )
);
Input.displayName = 'Input';

export { Input };
