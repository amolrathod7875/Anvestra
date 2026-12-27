import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { ResearchMode } from '../types/research';

export type ThemeMode = 'dark' | 'light' | 'system';

export interface Preferences {
  theme: ThemeMode;
  defaultMode: ResearchMode;
  sidebarCollapsed: boolean;
  researchActivityVisible: boolean;
}

interface PreferencesState extends Preferences {
  setTheme: (theme: ThemeMode) => void;
  setDefaultMode: (mode: ResearchMode) => void;
  setSidebarCollapsed: (value: boolean) => void;
  setResearchActivityVisible: (value: boolean) => void;
}

const initialState: Preferences = {
  theme: 'dark',
  defaultMode: 'auto',
  sidebarCollapsed: false,
  researchActivityVisible: true,
};

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      ...initialState,
      setTheme: (theme) => set({ theme }),
      setDefaultMode: (mode) => set({ defaultMode: mode }),
      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
      setResearchActivityVisible: (researchActivityVisible) => set({ researchActivityVisible }),
    }),
    { name: 'anvestra-preferences', storage: createJSONStorage(() => localStorage) },
  ),
);
