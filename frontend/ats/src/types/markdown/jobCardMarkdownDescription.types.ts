import type { JobCardMarkdownDescriptionMode } from '#/constants/generic';

export type { JobCardMarkdownDescriptionMode };

export type JobCardMarkdownDescriptionProps = {
  description: string;
  className?: string;
  /** When description is empty; omit to render nothing */
  emptyFallback?: string;
  /** preview: clamped cards (plain text if HTML); rich: full markdown/HTML on detail */
  mode?: JobCardMarkdownDescriptionMode;
};
