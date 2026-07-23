import { toast } from 'react-toastify';

import { MESSAGES } from '#/constants';
import { useRecruiterPerformanceQuery } from '#/data/jobs/queries/getRecruiterPerformance';
import { exportRecruiterPerformancePdf } from '#/utils';

export function useRecruiterPerformance() {
  const { data: rows = [], isPending, isError } = useRecruiterPerformanceQuery();

  const handleExportPdf = () =>
    void exportRecruiterPerformancePdf(rows).catch(() => toast.error(MESSAGES.RECRUITER_PERFORMANCE.EXPORT_PDF_ERROR));

  return { rows, isPending, isError, handleExportPdf };
}
