import { useEffect, useRef } from "react";
import { AppState, AppStateStatus } from "react-native";
import { useNetworkState } from "expo-network";
import { useSync } from "./useSync";
import useSettingsStore from "../store/settingsStore";

const SyncManager = () => {
  const { sync } = useSync();
  const networkState = useNetworkState();
  const { wifiOnly, autoSync } = useSettingsStore();

  const appState = useRef<AppStateStatus>(
    (AppState.currentState ?? "active") as AppStateStatus
  );

  // Network-aware interval
  useEffect(() => {
    if (!autoSync) return;

    const isOnline =
      networkState.isConnected && networkState.isInternetReachable;
    if (!isOnline) return;

    let interval: ReturnType<typeof setInterval> | null = null;

    if (networkState.type === "WIFI") {
      sync();

      interval = setInterval(() => {
        sync();
      }, 5000);
    } else if (networkState.type === "CELLULAR" && !wifiOnly) {
      sync();

      interval = setInterval(
        () => {
          sync();
        },
        5 * 60 * 60 * 1000
      );
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [
    networkState.type,
    networkState.isConnected,
    networkState.isInternetReachable,
    wifiOnly,
    autoSync,
    sync,
  ]);

  // App foreground aate hi sync
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextState) => {
      const wasBackground =
        appState.current === "background" || appState.current === "inactive";
      const isForeground = nextState === "active";

      if (wasBackground && isForeground) {
        sync();
      }
      appState.current = nextState;
    });

    return () => subscription.remove();
  }, [sync]);

  return null;
};

export default SyncManager;
