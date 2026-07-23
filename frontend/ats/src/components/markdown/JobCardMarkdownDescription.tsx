import type { JSX, ReactNode } from 'react';

import type { Components } from 'react-markdown';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';

import { JOB_CARD_DESCRIPTION_MODE } from '#/constants';
import type { JobCardMarkdownDescriptionProps } from '#/types/markdown/jobCardMarkdownDescription.types';
import { descriptionToPlainText, isHtmlDescription, normalizeDescriptionTables } from '#/utils/descriptionContent';
import { cn } from '#/utils/utils';

const previewSpan = ({ children }: { children?: ReactNode }) => <span>{children}</span>;
const previewSemibold = ({ children }: { children?: ReactNode }) => <span className='font-semibold'>{children}</span>;
const previewMedium = ({ children }: { children?: ReactNode }) => <span className='font-medium'>{children}</span>;

const previewMarkdownComponents: Components = {
  a: previewSpan,
  h1: previewSemibold,
  h2: previewSemibold,
  h3: previewMedium,
  h4: previewMedium,
  h5: previewMedium,
  h6: previewMedium,
  p: previewSpan,
  ul: previewSpan,
  ol: previewSpan,
  li: previewSpan,
};

const richMarkdownComponents: Components = {
  table: ({ children }) => (
    <div className='my-3 overflow-x-auto'>
      <table
        className={cn(
          // table-fixed + colgroup: first rows are colspan=2, so td width classes never set columns
          'w-full table-fixed border-collapse border border-line text-left text-[14px] leading-relaxed',
          '[&_td]:border [&_td]:border-line [&_td]:px-2.5 [&_td]:py-2 [&_td]:align-top [&_td]:text-ink-2',
          '[&_th]:border [&_th]:border-line [&_th]:px-2.5 [&_th]:py-2 [&_th]:align-top [&_th]:font-semibold [&_th]:text-ink',
          '[&_td:first-child:not([colspan])]:font-medium [&_td:first-child:not([colspan])]:text-ink'
        )}
      >
        <colgroup>
          {/* Inline width: td % widths are ignored when early rows are colspan=2 */}
          <col style={{ width: '20rem' }} />
          <col />
        </colgroup>
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => <thead className='bg-surface'>{children}</thead>,
  tbody: ({ children }) => <tbody>{children}</tbody>,
  tr: ({ children }) => <tr>{children}</tr>,
  th: ({ children, colSpan, rowSpan }) => (
    <th colSpan={colSpan} rowSpan={rowSpan}>
      {children}
    </th>
  ),
  td: ({ children, colSpan, rowSpan }) => (
    <td colSpan={colSpan} rowSpan={rowSpan}>
      {children}
    </td>
  ),
  h1: ({ children }) => <h1 className='mb-2 mt-4 text-lg font-semibold text-ink first:mt-0'>{children}</h1>,
  h2: ({ children }) => <h2 className='mb-2 mt-4 text-base font-semibold text-ink first:mt-0'>{children}</h2>,
  h3: ({ children }) => <h3 className='mb-1.5 mt-3 text-sm font-semibold text-ink first:mt-0'>{children}</h3>,
  p: ({ children }) => <p className='my-1.5 first:mt-0 last:mb-0 break-words'>{children}</p>,
  strong: ({ children }) => <strong className='font-semibold text-ink'>{children}</strong>,
  em: ({ children }) => <em className='italic'>{children}</em>,
  a: ({ href, children }) => (
    <a href={href} className='text-red underline' target='_blank' rel='noopener noreferrer'>
      {children}
    </a>
  ),
  ul: ({ children }) => <ul className='my-2 list-disc pl-5'>{children}</ul>,
  ol: ({ children }) => <ol className='my-2 list-decimal pl-5'>{children}</ol>,
  li: ({ children }) => <li className='my-0.5'>{children}</li>,
};

export function JobCardMarkdownDescription({
  description,
  className,
  emptyFallback,
  mode = JOB_CARD_DESCRIPTION_MODE.PREVIEW,
}: JobCardMarkdownDescriptionProps): JSX.Element | null {
  const emptyUi = emptyFallback === undefined ? null : <div className={className}>{emptyFallback}</div>;

  if (!description) return emptyUi;

  if (mode === JOB_CARD_DESCRIPTION_MODE.PREVIEW && isHtmlDescription(description)) {
    const plain = descriptionToPlainText(description);
    if (!plain) return emptyUi;
    return <div className={className}>{plain}</div>;
  }

  const isRich = mode === JOB_CARD_DESCRIPTION_MODE.RICH;
  const markdownSource = isRich ? normalizeDescriptionTables(description) : description;

  return (
    <div className={cn(isRich && 'max-w-none', className)}>
      <ReactMarkdown
        rehypePlugins={isRich ? [rehypeRaw, rehypeSanitize] : [rehypeSanitize]}
        components={isRich ? richMarkdownComponents : previewMarkdownComponents}
      >
        {markdownSource}
      </ReactMarkdown>
    </div>
  );
}
