import type { ApplicationQuestion, ApplicationQuestionType } from '#/types/jobs';

export interface QuestionBankRowProps {
  question: ApplicationQuestion;
  onFieldTypeChange: (id: number, fieldType: ApplicationQuestionType) => void;
  onRequiredToggle: (id: number, isRequired: boolean) => void;
  onLabelSave: (id: number, label: string) => void;
  onDelete: (id: number) => void;
}
