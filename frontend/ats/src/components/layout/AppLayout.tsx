import type { JSX } from 'react';

import { Outlet } from 'react-router-dom';

import { AppLayoutHeader } from '#/components/layout/AppLayoutHeader';
import { AppLayoutSidebar } from '#/components/layout/AppLayoutSidebar';
import { APP_LAYOUT_SIDEBAR } from '#/constants';
import { useSidebarExpanded, useToggleSidebar } from '#/store/useUIStore';

export function AppLayout(): JSX.Element {
  const sidebarExpanded = useSidebarExpanded();
  const handleToggleSidebar = useToggleSidebar();

  const sidebarWidth = sidebarExpanded ? APP_LAYOUT_SIDEBAR.EXPANDED_WIDTH_PX : APP_LAYOUT_SIDEBAR.COLLAPSED_WIDTH_PX;

  return (
    <div
      className='grid min-h-screen text-ink transition-[grid-template-columns] duration-200 ease-out'
      style={{ gridTemplateColumns: `${sidebarWidth}px 1fr` }}
    >
      <AppLayoutSidebar expanded={sidebarExpanded} onToggleExpanded={handleToggleSidebar} />

      <div className='flex min-w-0 flex-col bg-surface'>
        <AppLayoutHeader />

        <div className='w-full p-6'>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
