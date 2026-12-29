import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { SettingsState } from "../types/settings";

const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      autoSync: true,
      wifiOnly: false,
      saveToGallery: false,
      compressPhotos: true,
      photoQuality: "high",

      setAutoSync: (value) => set({ autoSync: value }),
      setWifiOnly: (value) => set({ wifiOnly: value }),
      setSaveToGallery: (value) => set({ saveToGallery: value }),
      setCompressPhotos: (value) => set({ compressPhotos: value }),
      setPhotoQuality: (value) => set({ photoQuality: value }),
    }),
    {
      name: "snapnote-settings",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export default useSettingsStore;
