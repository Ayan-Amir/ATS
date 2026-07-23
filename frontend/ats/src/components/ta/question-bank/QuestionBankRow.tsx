import type { JSX } from 'react';
import { useState } from 'react';

import { Check, Pencil, Trash2, X } from 'lucide-react';

import { Input } from '#/components/ui/Input';
import { QUESTION_TYPE_OPTIONS } from '#/constants';
import type { QuestionBankRowProps } from '#/types/ta/questionBank.types';
import { cn } from '#/utils';

export function QuestionBankRow({
  question,
  onFieldTypeChange,
  onRequiredToggle,
  onLabelSave,
  onDelete,
}: QuestionBankRowProps): JSX.Element {
  const [isEditing, setIsEditing] = useState(false);
  const [labelDraft, setLabelDraft] = useState(question.label);

  const handleStartEdit = () => {
    setLabelDraft(question.label);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setLabelDraft(question.label);
    setIsEditing(false);
  };

  const handleSaveEdit = () => {
    const next = labelDraft.trim();
    if (next && next !== question.label) onLabelSave(question.id, next);
    setIsEditing(false);
  };

  return (
    <div className='flex items-center gap-4 border-b border-line-2 py-3.5 last:border-b-0'>
      <div className='min-w-0 flex-1'>
        {isEditing ? (
          <div className='flex items-center gap-2'>
            <Input
              value={labelDraft}
              onChange={event => setLabelDraft(event.target.value)}
              aria-label='Edit question'
              className='h-9'
              autoFocus
            />
            <button
              type='button'
              onClick={handleSaveEdit}
              aria-label='Save question'
              className='flex size-8 flex-none items-center justify-center rounded-md text-success hover:bg-surface'
            >
              <Check size={16} strokeWidth={1.8} />
            </button>
            <button
              type='button'
              onClick={handleCancelEdit}
              aria-label='Cancel editing'
              className='flex size-8 flex-none items-center justify-center rounded-md text-ink-4 hover:bg-surface'
            >
              <X size={16} strokeWidth={1.8} />
            </button>
          </div>
        ) : (
          <span className='truncate text-sm font-medium text-ink'>{question.label}</span>
        )}
      </div>

      <div className='flex flex-none items-center gap-1 rounded-lg bg-surface p-1'>
        {QUESTION_TYPE_OPTIONS.map(option => {
          const isSelected = question.fieldType === option.value;
          return (
            <button
              key={option.value}
              type='button'
              onClick={() => onFieldTypeChange(question.id, option.value)}
              aria-pressed={isSelected}
              className={cn(
                'rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                isSelected ? 'bg-primary text-cats-white shadow-sh-1' : 'text-ink-3 hover:text-ink'
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <label className='flex flex-none cursor-pointer items-center gap-2 text-xs font-medium text-ink-3'>
        <input
          type='checkbox'
          checked={question.isRequired}
          onChange={event => onRequiredToggle(question.id, event.target.checked)}
          className='size-4 rounded border-line accent-primary'
        />
        Required
      </label>

      {!isEditing && (
        <div className='flex flex-none items-center gap-1'>
          <button
            type='button'
            onClick={handleStartEdit}
            aria-label={`Edit ${question.label}`}
            className='flex size-8 items-center justify-center rounded-md text-primary hover:bg-surface'
          >
            <Pencil size={15} strokeWidth={1.7} />
          </button>
          <button
            type='button'
            onClick={() => onDelete(question.id)}
            aria-label={`Delete ${question.label}`}
            className='flex size-8 items-center justify-center rounded-md text-ink-4 hover:bg-surface hover:text-danger'
          >
            <Trash2 size={15} strokeWidth={1.7} />
          </button>
        </div>
      )}
    </div>
  );
}
