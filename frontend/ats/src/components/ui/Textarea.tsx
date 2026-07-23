import * as React from 'react';

import { cn } from '#/utils/utils';

const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<'textarea'>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      data-slot='textarea'
      className={cn(
        'flex min-h-16 w-full rounded-btn border border-line bg-white px-3 py-2.5 font-sans text-sm text-ink transition-[border-color,box-shadow]',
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
Textarea.displayName = 'Textarea';

export { Textarea };
