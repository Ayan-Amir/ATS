import dayjs from 'dayjs';

import { RECRUITER_PERFORMANCE_TABLE_HEADERS } from '#/constants';
import type { RecruiterPerformanceRow } from '#/types/ta/recruiterPerformance.types';
import { staffUserFullName } from '#/utils/helperFunctions';

const PAGE_MARGIN = 48;

/**
 * Builds and downloads a structured Recruiter Performance PDF report:
 * branded header, generation timestamp, paginated data table, and page footer.
 * jspdf is loaded on demand so it stays out of the main bundle.
 */
export async function exportRecruiterPerformancePdf(rows: RecruiterPerformanceRow[]): Promise<void> {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);

  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const generatedAt = dayjs();

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(17, 24, 39);
  doc.text('Recruiter Performance Report', PAGE_MARGIN, 64);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(107, 114, 128);
  doc.text('Cogent ATS', pageWidth - PAGE_MARGIN, 64, { align: 'right' });
  doc.text(`How each recruiter's assigned roles are trending. ${rows.length} recruiter(s).`, PAGE_MARGIN, 82);
  doc.text(`Generated ${generatedAt.format('MMM D, YYYY h:mm A')}`, PAGE_MARGIN, 96);

  autoTable(doc, {
    startY: 116,
    margin: { left: PAGE_MARGIN, right: PAGE_MARGIN },
    head: [[...RECRUITER_PERFORMANCE_TABLE_HEADERS]],
    body: rows.map(row => [
      `${staffUserFullName(row)}\n${row.email}`,
      row.activeCount,
      row.closedHiredCount,
      row.candidateCount,
      `${row.openingsFilled}/${row.openingsTotal}`,
    ]),
    styles: { fontSize: 9, cellPadding: 6, textColor: [55, 65, 81] },
    headStyles: { fillColor: [17, 24, 39], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [249, 250, 251] },
    didDrawPage: () => {
      const pageHeight = doc.internal.pageSize.getHeight();
      doc.setFontSize(9);
      doc.setTextColor(107, 114, 128);
      doc.text(`Page ${doc.getNumberOfPages()}`, pageWidth - PAGE_MARGIN, pageHeight - 24, { align: 'right' });
    },
  });

  doc.save(`recruiter-performance-${generatedAt.format('YYYY-MM-DD')}.pdf`);
}
