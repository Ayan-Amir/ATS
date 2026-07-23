import type { JSX } from 'react';

import { Bell } from 'lucide-react';
import { useLocation } from 'react-router-dom';

import { Button } from '#/components/ui/Button';
import { useAuth } from '#/context';
import { appLayoutBreadcrumbFromPathname } from '#/utils';

function useAppLayoutBreadcrumb(): string {
  const { pathname, search } = useLocation();
  const { user } = useAuth();
  return appLayoutBreadcrumbFromPathname(pathname, user?.role, search);
}

export function AppLayoutHeader(): JSX.Element {
  const breadcrumb = useAppLayoutBreadcrumb();
  const crumbs = breadcrumb.split('›');

  return (
    <header className='sticky top-0 z-30 flex h-16 flex-none items-center justify-between gap-4 border-b border-line bg-cats-white px-6'>
      <div className='flex items-center gap-2 text-[18px] font-bold tracking-[0.02em] text-ink-3'>
        {crumbs.map((crumb, i) => (
          <span
            key={crumbs
              .slice(0, i + 1)
              .map(c => c.trim())
              .join('/')}
            className='flex items-center gap-2'
          >
            {i > 0 && <span className='text-ink-4'>›</span>}
            <span className={i === crumbs.length - 1 ? 'text-ink' : ''}>{crumb}</span>
          </span>
        ))}
      </div>
      <Button
        type='button'
        variant='ghost'
        size='icon'
        className='text-ink-2 hover:bg-surface focus-visible:ring-red-ring'
        aria-label='Notifications'
      >
        <Bell size={18} strokeWidth={2} />
      </Button>
    </header>
  );
}
