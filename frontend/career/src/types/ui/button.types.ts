import type * as React from 'react';

import type { VariantProps } from 'class-variance-authority';

import type { buttonVariants } from '#/components/ui/buttonVariants';

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  };
