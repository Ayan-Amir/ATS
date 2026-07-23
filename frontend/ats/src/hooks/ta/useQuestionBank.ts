import { useState } from 'react';

import { toast } from 'react-toastify';

import { MESSAGES } from '#/constants';
import { useQuestionBankMutations } from '#/data/jobs/mutations/questionBankMutations';
import { useQuestionBankQuery } from '#/data/jobs/queries/getQuestionBank';
import type { ApplicationQuestionType, UpdateApplicationQuestionPayload } from '#/types/jobs';

export function useQuestionBank() {
  const { data, isPending, isError } = useQuestionBankQuery();
  const { create, update, remove } = useQuestionBankMutations();
  const [draftLabel, setDraftLabel] = useState('');

  const questions = data?.results ?? [];

  const handleAddQuestion = () => {
    const label = draftLabel.trim();
    if (!label) {
      toast.error(MESSAGES.QUESTION_BANK.EMPTY_LABEL);
      return;
    }
    create.mutate(
      { label, order: questions.length },
      {
        onSuccess: () => setDraftLabel(''),
        onError: () => toast.error(MESSAGES.QUESTION_BANK.CREATE_ERROR),
      }
    );
  };

  const handleUpdateQuestion = (payload: UpdateApplicationQuestionPayload) =>
    update.mutate(payload, { onError: () => toast.error(MESSAGES.QUESTION_BANK.UPDATE_ERROR) });

  const handleFieldTypeChange = (id: number, fieldType: ApplicationQuestionType) =>
    handleUpdateQuestion({ id, fieldType });

  const handleRequiredToggle = (id: number, isRequired: boolean) => handleUpdateQuestion({ id, isRequired });

  const handleLabelSave = (id: number, label: string) => handleUpdateQuestion({ id, label: label.trim() });

  const handleDeleteQuestion = (id: number) =>
    remove.mutate(id, { onError: () => toast.error(MESSAGES.QUESTION_BANK.DELETE_ERROR) });

  return {
    questions,
    isPending,
    isError,
    draftLabel,
    setDraftLabel,
    isAdding: create.isPending,
    handleAddQuestion,
    handleFieldTypeChange,
    handleRequiredToggle,
    handleLabelSave,
    handleDeleteQuestion,
  };
}
