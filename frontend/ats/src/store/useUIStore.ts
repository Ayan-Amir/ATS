import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

import type { UIState } from '#/types/store/uiStore.types';

export const useUIStore = create<UIState>()(
  devtools(
    persist(
      set => ({
        sidebarExpanded: true,
        toggleSidebar: () => set(state => ({ sidebarExpanded: !state.sidebarExpanded })),
      }),
      { name: 'ui-storage' }
    )
  )
);

export const useSidebarExpanded = (): UIState['sidebarExpanded'] => useUIStore(s => s.sidebarExpanded);
export const useToggleSidebar = (): UIState['toggleSidebar'] => useUIStore(s => s.toggleSidebar);
