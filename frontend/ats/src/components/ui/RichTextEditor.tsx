import type { JSX } from 'react';

import ReactQuill, { Quill } from 'react-quill-new';
import type { EmitterSource } from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';

import type { RichTextEditorProps } from '#/types/ui/richTextEditor.types';
import { cn } from '#/utils/utils';

const FONT_SIZES = ['12px', '14px', '16px', '18px', '20px', '24px', '32px'];

const SizeStyle = Quill.import('attributors/style/size') as { whitelist: string[] };
SizeStyle.whitelist = FONT_SIZES;
Quill.register('attributors/style/size', SizeStyle, true);

const TOOLBAR_OPTIONS = [
  [{ header: [1, 2, 3, false] }],
  [{ size: FONT_SIZES }],
  ['bold', 'italic', 'underline'],
  [{ list: 'ordered' }, { list: 'bullet' }],
  ['link', 'clean'],
];

export function RichTextEditor({ id, value, onChange, placeholder, className }: RichTextEditorProps): JSX.Element {
  const handleChange = (next: string, _delta: unknown, source: EmitterSource) => {
    if (source === 'user') onChange(next);
  };

  return (
    <div
      id={id}
      className={cn(
        'rich-text-editor rounded-btn border border-line bg-white [&_.ql-container]:rounded-b-btn [&_.ql-container]:border-line [&_.ql-container]:font-sans [&_.ql-container]:text-sm [&_.ql-picker.ql-size]:w-[70px] [&_.ql-toolbar]:rounded-t-btn [&_.ql-toolbar]:border-line',
        className
      )}
    >
      {/* Quill's own CSS sets .ql-editor{height:100%}, which wins over Tailwind utility classes here
          (import order), so the fixed height + scroll and size-picker label fix both need real CSS. */}
      <style>{`
        .rich-text-editor .ql-container {
          height: 220px;
        }
        .rich-text-editor .ql-editor {
          height: 100%;
          overflow-y: auto;
        }
        .rich-text-editor .ql-picker.ql-size .ql-picker-label::before,
        .rich-text-editor .ql-picker.ql-size .ql-picker-item::before {
          content: attr(data-value);
        }
      `}</style>
      <ReactQuill
        theme='snow'
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        modules={{ toolbar: TOOLBAR_OPTIONS }}
      />
    </div>
  );
}
