import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from '@/lib/api';

export interface LocationData {
  district_id: string | number;
  district_name: string;
  upazila_id: string | number;
  upazila_name: string;
}

interface LocationState {
  location: LocationData | null;
  hydrated: boolean;
  setLocation: (l: LocationData) => Promise<void>;
  syncToServer: () => Promise<void>;
}

export const useLocationStore = create<LocationState>()(
  persist(
    (set, get) => ({
      location: null,
      hydrated: false,
      setLocation: async (l) => {
        set({ location: l });
        try { await api.post('/set-location', l); } catch { /* session sync is best-effort */ }
      },
      syncToServer: async () => {
        const l = get().location;
        if (l) { try { await api.post('/set-location', l); } catch { /* ignore */ } }
      },
    }),
    {
      name: 'sohojogi_location',
      partialize: (s) => ({ location: s.location }),
      onRehydrateStorage: () => (state) => { if (state) state.hydrated = true; },
    }
  )
);
