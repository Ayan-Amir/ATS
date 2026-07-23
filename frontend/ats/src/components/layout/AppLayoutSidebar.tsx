import { useState, type JSX } from 'react';

import { LogOut, PanelLeftClose } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import { DestructiveConfirmDialog } from '#/components/common/DestructiveConfirmDialog';
import { Button } from '#/components/ui/Button';
import { HM_NAV, ROUTES, STAFF_ROLE, STAFF_ROLE_LABEL, TA_NAV } from '#/constants';
import { useAuth } from '#/context';
import type { AppLayoutNavItem, AppLayoutSidebarProps } from '#/types/layout/appLayout.types';
import { cn, initialsFromNames } from '#/utils';

export function AppLayoutSidebar({ expanded, onToggleExpanded }: AppLayoutSidebarProps): JSX.Element {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const navItems = user?.role === STAFF_ROLE.TA_MANAGER ? TA_NAV : HM_NAV;
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);

  const handleLogoutClick = () => setIsLogoutConfirmOpen(true);

  const handleLogoutConfirmOpenChange = (open: boolean) => setIsLogoutConfirmOpen(open);

  const handleLogoutConfirm = () => {
    setIsLogoutConfirmOpen(false);
    void logout().then(() => navigate(ROUTES.AUTH));
  };

  const isActive = (item: AppLayoutNavItem) => (item.exact ? pathname === item.to : pathname.startsWith(item.to));

  return (
    <aside className='sticky top-0 z-40 flex h-screen w-full flex-col bg-sidebar-bg'>
      <div
        className={cn(
          'flex flex-none border-b border-white/[0.08]',
          expanded ? 'h-16 items-center gap-2.5 px-4' : 'flex-col items-center gap-2 py-3'
        )}
      >
        <span
          className='flex size-[26px] flex-none items-center justify-center rounded-lg bg-red font-sans text-xs font-semibold text-white cursor-pointer'
          onClick={onToggleExpanded}
        >
          C
        </span>
        {expanded && (
          <>
            <span className='min-w-0 flex-1 truncate text-lg font-semibold tracking-[-0.01em] text-white'>
              cogent<span className='text-red'>.</span>
            </span>
            <Button
              type='button'
              variant='ghost'
              size='icon'
              onClick={onToggleExpanded}
              aria-expanded={expanded}
              title='Expand sidebar'
              className='size-8 flex-none rounded-lg text-white/[0.55] hover:bg-white/[0.06] hover:text-white/80 focus-visible:ring-red-ring'
            >
              <PanelLeftClose size={18} strokeWidth={2} />
            </Button>
          </>
        )}
      </div>

      <nav className={cn('flex-1 overflow-y-auto py-3.5', expanded ? 'px-3' : 'px-2')}>
        {expanded && (
          <p className='mb-2 px-2.5 font-sans text-[10px] font-medium uppercase tracking-[0.1em] text-white/[0.38]'>
            Main
          </p>
        )}
        <div className='flex flex-col gap-0.5'>
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                title={expanded ? undefined : item.label}
                className={cn(
                  'flex items-center rounded-lg border-l-2 py-2 text-[16px] font-medium no-underline transition-colors duration-[120ms]',
                  expanded ? 'gap-2.5 px-2.5' : 'justify-center px-2',
                  isActive(item)
                    ? 'border-red bg-red/[0.14] text-white [&_svg]:stroke-red'
                    : 'border-transparent text-white/[0.72] hover:bg-white/[0.06] hover:text-white'
                )}
              >
                <Icon size={18} strokeWidth={2} />
                {expanded && item.label}
              </Link>
            );
          })}
        </div>
      </nav>

      <div
        className={cn(
          'flex flex-none border-t border-white/[0.08]',
          expanded ? 'items-center gap-2.5 px-3.5 py-3' : 'flex-col items-center gap-2 px-2 py-3'
        )}
      >
        <span className='flex h-8 w-8 flex-none items-center justify-center rounded-full bg-av-2 text-[12px] font-semibold text-av-ink'>
          {user ? initialsFromNames(user.firstName, user.lastName) : '?'}
        </span>
        {expanded && (
          <div className='min-w-0 flex-1'>
            <div className='truncate text-sm font-medium text-white'>
              {user ? `${user.firstName} ${user.lastName}` : ''}
            </div>
            <div className='font-sans text-[12px] tracking-[0.04em] text-white/[0.45]'>
              {user?.role && (STAFF_ROLE_LABEL[user.role] ?? user.role)}
            </div>
          </div>
        )}
        <Button
          type='button'
          variant='outline'
          size='icon'
          onClick={handleLogoutClick}
          title='Logout'
          className='size-7 flex-none rounded-lg border-white/[0.12] bg-transparent text-white/[0.55] shadow-none hover:border-white/25 hover:bg-transparent hover:text-white/80 focus-visible:ring-red-ring'
        >
          <LogOut size={16} strokeWidth={2} />
        </Button>
      </div>
      <DestructiveConfirmDialog
        open={isLogoutConfirmOpen}
        onOpenChange={handleLogoutConfirmOpenChange}
        title='Logout?'
        description='You will need to sign in again to access the staff portal.'
        confirmLabel='Logout'
        onConfirm={handleLogoutConfirm}
      />
    </aside>
  );
}
