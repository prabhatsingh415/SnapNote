import { create } from "zustand";

export type ToastType = "success" | "error" | "info";
export type ToastItem = { id: number; message: string; type: ToastType };

type ToastState = {
  toast: ToastItem | null;
  show: (message: string, type?: ToastType) => void;
  hide: () => void;
};

let nextId = 1;

const useToastStore = create<ToastState>((set) => ({
  toast: null,
  show: (message, type = "info") =>
    set({ toast: { id: nextId++, message, type } }),
  hide: () => set({ toast: null }),
}));

/** Works anywhere, even outside React components (hooks, API files, sync code). */
export const toast = {
  success: (message: string) => useToastStore.getState().show(message, "success"),
  error: (message: string) => useToastStore.getState().show(message, "error"),
  info: (message: string) => useToastStore.getState().show(message, "info"),
};

export default useToastStore;
