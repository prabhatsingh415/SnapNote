import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback } from "react";
import { useQueue } from "./queue";

export const useFailedBackupEligibility = () => {
  const { getFailedQueueCount } = useQueue();

  const shouldShowFailedBackupPopup = useCallback(
    async (userId: string): Promise<boolean> => {
      const key = `failed_backup_popup_${userId}`;

      const handled = await AsyncStorage.getItem(key);

      if (handled === "true") return false;

      const count = await getFailedQueueCount(userId);

      return count > 0;
    },
    [getFailedQueueCount]
  );

  const markFailedBackupHandled = useCallback(async (userId: string) => {
    const key = `failed_backup_popup_${userId}`;

    await AsyncStorage.setItem(key, "true");
  }, []);

  return {
    shouldShowFailedBackupPopup,
    markFailedBackupHandled,
  };
};
