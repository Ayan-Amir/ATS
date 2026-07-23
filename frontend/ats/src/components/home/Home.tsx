import type { JSX } from 'react';

import { Button } from '#/components/ui/Button';
import { useAuth } from '#/context';

export default function Home(): JSX.Element {
  const { user, logout } = useAuth();

  const handleLogoutClick = () => void logout();

  return (
    <div className='p-6 max-w-3xl mx-auto'>
      <div className='flex items-center justify-between mb-4'>
        <h1 className='text-2xl font-bold text-blue-600'>Cogent Labs</h1>
        {user && (
          <div className='flex items-center gap-3 text-sm'>
            <span className='text-muted-foreground'>{user.email}</span>
            <Button type='button' variant='outline' size='sm' onClick={handleLogoutClick}>
              Logout
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
