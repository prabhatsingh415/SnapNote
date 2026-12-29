import { ReactNode } from "react";

export type PhotoQuality = "high" | "medium" | "low";

export interface SettingsState {
  autoSync: boolean;
  wifiOnly: boolean;
  saveToGallery: boolean;
  compressPhotos: boolean;
  photoQuality: PhotoQuality;

  setAutoSync: (value: boolean) => void;
  setWifiOnly: (value: boolean) => void;
  setSaveToGallery: (value: boolean) => void;
  setCompressPhotos: (value: boolean) => void;
  setPhotoQuality: (value: PhotoQuality) => void;
}

export type SettingsGroupProps = {
  title: string;
  children: ReactNode;
};

export type SettingsRowProps = {
  label: string;
  value?: string;
  accessory?: ReactNode;
  onPress?: () => void;
};
