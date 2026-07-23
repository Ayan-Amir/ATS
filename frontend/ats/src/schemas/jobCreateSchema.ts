import { z } from 'zod';

import { JOB_CREATE_OPENINGS_MAX, JOB_CREATE_TITLE_MAX_LENGTH, MESSAGES } from '#/constants';
import { descriptionToPlainText } from '#/utils/descriptionContent';

/**
 * Zod schema for the job request creation form. Every field is required.
 * Description arrives as Quill HTML, so it's checked against its stripped
 * plain-text length rather than the raw markup (an empty editor still emits
 * `<p><br></p>`).
 */
export const jobCreateFormSchema = z.object({
  title: z
    .string()
    .max(JOB_CREATE_TITLE_MAX_LENGTH, MESSAGES.JOB_CREATE.TITLE_MAX)
    .min(1, MESSAGES.JOB_CREATE.TITLE_REQUIRED),
  department: z.string().min(1, MESSAGES.JOB_CREATE.DEPARTMENT_REQUIRED),
  numberOfOpenings: z
    .number({ invalid_type_error: MESSAGES.JOB_CREATE.OPENINGS_MIN })
    .int(MESSAGES.JOB_CREATE.OPENINGS_MIN)
    .min(1, MESSAGES.JOB_CREATE.OPENINGS_MIN)
    .max(JOB_CREATE_OPENINGS_MAX, MESSAGES.JOB_CREATE.OPENINGS_MAX),
  yearsOfExperience: z.string().min(1, MESSAGES.JOB_CREATE.YEARS_OF_EXPERIENCE_REQUIRED),
  description: z
    .string()
    .refine(value => descriptionToPlainText(value).length > 0, MESSAGES.JOB_CREATE.DESCRIPTION_REQUIRED),
});

export type JobCreateFormData = z.infer<typeof jobCreateFormSchema>;
