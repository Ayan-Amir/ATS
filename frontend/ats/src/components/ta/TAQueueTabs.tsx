import type { JSX } from 'react';

import { TA_QUEUE_TABS } from '#/constants';
import type { TAQueueTabsProps } from '#/types/ta/taQueue.types';
import { cn } from '#/utils';

export function TAQueueTabs({ active, onTabChange }: TAQueueTabsProps): JSX.Element {
  return (
    <div className='inline-flex gap-0.5 rounded-lg border border-line bg-cats-white p-0.5'>
      {TA_QUEUE_TABS.map(tab => {
        const handleTabClick = () => onTabChange(tab.key);
        return (
          <button
            key={tab.key}
            type='button'
            onClick={handleTabClick}
            className={cn(
              'cursor-pointer rounded-md border-0 px-3.5 py-1.5 font-sans text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-ring',
              active === tab.key
                ? 'bg-surface text-ink shadow-[inset_0_0_0_1px_theme(colors.line)]'
                : 'bg-transparent text-ink-3 hover:text-ink'
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
