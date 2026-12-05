import { create } from 'zustand';

export type GlobalModal = 'login' | 'join' | 'location' | null;

interface UIState {
  modal: GlobalModal;
  openModal: (m: Exclude<GlobalModal, null>) => void;
  closeModal: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  modal: null,
  openModal: (m) => set({ modal: m }),
  closeModal: () => set({ modal: null }),
}));
