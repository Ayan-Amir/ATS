export type ApplicationQuestionType = 'TEXT' | 'DROPDOWN' | 'DATE';

export interface ApplicationQuestion {
  id: number;
  label: string;
  fieldType: ApplicationQuestionType;
  isRequired: boolean;
  order: number;
  created: string;
  modified: string;
}

export interface CreateApplicationQuestionPayload {
  label: string;
  fieldType?: ApplicationQuestionType;
  isRequired?: boolean;
  order?: number;
}

export interface UpdateApplicationQuestionPayload {
  id: number;
  label?: string;
  fieldType?: ApplicationQuestionType;
  isRequired?: boolean;
  order?: number;
}
