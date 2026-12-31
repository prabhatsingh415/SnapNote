import { useCallback } from "react";
import { useNetworkState } from "expo-network";

import { useNotes } from "../db/useNotes";
import { fetchBackendNoteIds } from "../api/notesApi";
import { getRestoreFlag, setRestoreFlag } from "../utils/restoreFlag";

export const useRestoreEligibility = () => {
  const network = useNetworkState();
  const { getRestoreBlockedIds } = useNotes();

  const isOnline =
    network.isConnected === true && network.isInternetReachable !== false;

  const getMissingRestoreCount = useCallback(
    async (userId: string): Promise<number> => {
      const [backendIds, blockedIds] = await Promise.all([
        fetchBackendNoteIds(userId),
        getRestoreBlockedIds(userId),
      ]);

      return backendIds.filter((id) => !blockedIds.has(id)).length;
    },
    [getRestoreBlockedIds]
  );

  const shouldShowRestorePopup = useCallback(
    async (userId: string): Promise<boolean> => {
      const flag = await getRestoreFlag(userId);

      if (flag) return false;

      const missingCount = await getMissingRestoreCount(userId);

      return missingCount > 0;
    },
    [getMissingRestoreCount]
  );

  const markRestoreHandled = useCallback(
    async (userId: string): Promise<void> => {
      await setRestoreFlag(userId);
    },
    []
  );

  return {
    isOnline,
    getMissingRestoreCount,
    shouldShowRestorePopup,
    markRestoreHandled,
  };
};
