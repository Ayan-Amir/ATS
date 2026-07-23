const HTML_TAG = /<\/?[a-z][\s\S]*>/i;

export function isHtmlDescription(content: string): boolean {
  return HTML_TAG.test(content);
}

/** Plain text for clamped card previews (TipTap HTML tables, etc.). */
export function descriptionToPlainText(content: string): string {
  if (!content) return '';
  if (!isHtmlDescription(content)) return content;

  if (typeof DOMParser === 'undefined') {
    return content
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  const doc = new DOMParser().parseFromString(content, 'text/html');
  return (doc.body.textContent ?? '').replace(/\s+/g, ' ').trim();
}

const cellHasText = (cell: Element): boolean => (cell.textContent ?? '').replace(/\s+/g, '').length > 0;

const WIDTH_ATTRS = ['width', 'style', 'data-colwidth', 'colwidth'] as const;

/** Drop TipTap column widths so our CSS controls label vs body split. */
const stripLayoutWidths = (el: Element): void => {
  for (const attr of WIDTH_ATTRS) el.removeAttribute(attr);
};

/**
 * TipTap stores job cards as 2-col layout tables (label | body, or content | empty).
 * Keep the table, but normalize rows: a single filled cell becomes colspan=2 so
 * section headers / paragraphs don't leave an empty right column.
 */
export function normalizeDescriptionTables(content: string): string {
  if (!content || !isHtmlDescription(content) || typeof DOMParser === 'undefined') {
    return content;
  }

  const doc = new DOMParser().parseFromString(content, 'text/html');
  const tables = [...doc.body.querySelectorAll('table')].reverse();

  for (const table of tables) {
    stripLayoutWidths(table);
    for (const el of table.querySelectorAll('colgroup, col, th, td')) stripLayoutWidths(el);
    table.querySelector('colgroup')?.remove();

    for (const row of Array.from(table.rows)) {
      const filled = Array.from(row.cells).filter(cellHasText);
      if (filled.length === 0) {
        row.remove();
        continue;
      }
      if (filled.length === 1 && row.cells.length > 1) {
        const cell = filled[0];
        cell.setAttribute('colspan', String(Math.max(row.cells.length, 2)));
        for (const other of Array.from(row.cells)) {
          if (other !== cell) other.remove();
        }
      }
    }
  }

  return doc.body.innerHTML;
}
