import type { JSX } from 'react';

import { Plus } from 'lucide-react';

import { QuestionBankRow } from '#/components/ta/question-bank/QuestionBankRow';
import { Button } from '#/components/ui/Button';
import { Input } from '#/components/ui/Input';
import { MESSAGES } from '#/constants';
import { useQuestionBank } from '#/hooks/ta/useQuestionBank';

export default function QuestionBank(): JSX.Element {
  const {
    questions,
    isPending,
    isError,
    draftLabel,
    setDraftLabel,
    isAdding,
    handleAddQuestion,
    handleFieldTypeChange,
    handleRequiredToggle,
    handleLabelSave,
    handleDeleteQuestion,
  } = useQuestionBank();

  const handleDraftKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleAddQuestion();
    }
  };

  return (
    <div>
      <div className='mb-5'>
        <h1 className='text-[22px] font-semibold tracking-[-0.015em] text-ink'>Question Bank</h1>
        <p className='mt-0.5 text-sm text-ink-3'>Manage the default application questions used on every job request.</p>
      </div>

      <div className='rounded-card border border-line bg-cats-white p-6 shadow-sh-1' aria-busy={isPending}>
        <h2 className='text-base font-semibold text-ink'>Default Application Question Bank</h2>
        <p className='mt-0.5 text-sm text-ink-3'>
          These defaults pre-fill the Application Question Bank on every new job request.
        </p>

        <div className='mt-5'>
          {isPending ? (
            <div className='py-12 text-center text-sm text-ink-4'>Loading questions…</div>
          ) : isError ? (
            <div className='py-12 text-center text-sm text-ink-4'>{MESSAGES.QUESTION_BANK.LOAD_ERROR}</div>
          ) : questions.length === 0 ? (
            <div className='py-12 text-center text-sm text-ink-4'>No default questions yet.</div>
          ) : (
            questions.map(question => (
              <QuestionBankRow
                key={question.id}
                question={question}
                onFieldTypeChange={handleFieldTypeChange}
                onRequiredToggle={handleRequiredToggle}
                onLabelSave={handleLabelSave}
                onDelete={handleDeleteQuestion}
              />
            ))
          )}
        </div>

        <div className='mt-5 flex items-center gap-3'>
          <Input
            value={draftLabel}
            onChange={event => setDraftLabel(event.target.value)}
            onKeyDown={handleDraftKeyDown}
            placeholder='Add a default question…'
            aria-label='Add a default question'
            className='h-11'
          />
          <Button
            type='button'
            onClick={handleAddQuestion}
            disabled={isAdding}
            className='h-11 flex-none gap-2 px-5 text-sm font-medium'
          >
            <Plus size={16} strokeWidth={1.8} />
            Add Question
          </Button>
        </div>
      </div>
    </div>
  );
}
