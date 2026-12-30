type Theme = "light" | "dark" | "system";

export interface ThemeState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

export type RestoreStoreProps = {
  isRestoring: boolean;
  startRestore: () => boolean;
  finishRestore: () => void;
};
