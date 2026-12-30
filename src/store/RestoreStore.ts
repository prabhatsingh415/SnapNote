import { create } from "zustand";
import { RestoreStoreProps } from "../types/Store";

const useRestoreStore = create<RestoreStoreProps>((set, get) => ({
  isRestoring: false,

  startRestore: () => {
    if (get().isRestoring) return false;

    set({ isRestoring: true });
    return true;
  },

  finishRestore: () => {
    set({ isRestoring: false });
  },
}));

export default useRestoreStore;
