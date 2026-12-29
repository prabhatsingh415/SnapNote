import { create } from "zustand";
import { ToastState, ToastType } from "../types/uiProp";

let nextId = 1;

const useToastStore = create<ToastState>((set) => ({
  toast: null,
  show: (message, type = "info") =>
    set({ toast: { id: nextId++, message, type } }),
  hide: () => set({ toast: null }),
}));

/** Works anywhere, even outside React components (hooks, API files, sync code). */
export const toast = {
  success: (message: string) =>
    useToastStore.getState().show(message, "success"),
  error: (message: string) => useToastStore.getState().show(message, "error"),
  info: (message: string) => useToastStore.getState().show(message, "info"),
};

export default useToastStore;
