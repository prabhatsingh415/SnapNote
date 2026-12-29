import { create } from "zustand";
import { AuthState } from "../types/auth";

const useAuthStore = create<AuthState>((set) => ({
  session: null,
  user: null,
  isLoading: true,

  setSession: (session) =>
    set({
      session,
      user: session?.user ?? null,
    }),

  setLoading: (isLoading) => set({ isLoading }),
}));

export default useAuthStore;
