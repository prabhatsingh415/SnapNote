import { useNetworkState } from "expo-network";
import { useQueue } from "./queue";
import { useSQLiteContext } from "expo-sqlite";
import { Operation } from "../types/migration";
import { QueueItem } from "../types/queue";
import { useNotes } from "../db/useNotes";
import {
  createNoteOnBackend,
  updateNoteOnBackend,
  deleteNoteOnBackend,
  togglePinOnBackend,
} from "../api/notesApi";
import useSettingsStore from "../store/settingsStore";
import { useCallback } from "react";
import { SyncResult } from "../types/uiProp";
import useAuthStore from "../store/AuthStore";
import { MAX_AUTO_RETRY_COUNT } from "./syncConfig";

let isSyncRunning = false;

export const useSync = () => {
  const networkState = useNetworkState();
  const db = useSQLiteContext();
  const user = useAuthStore((state) => state.user);
  const { changeStatusToSynced } = useNotes();
  const { getQueue, popQueue, incrementRetryCounter } = useQueue();
  const { wifiOnly, autoSync } = useSettingsStore();

  const canSync =
    autoSync &&
    networkState.isConnected &&
    networkState.isInternetReachable &&
    (!wifiOnly || networkState.type === "WIFI");

  const processQueueItem = useCallback(
    async (item: QueueItem) => {
      try {
        const payload = item.payload ? JSON.parse(item.payload) : null;

        switch (item.operation) {
          case Operation.CREATE:
            await createNoteOnBackend(item.userId, payload);
            break;
          case Operation.UPDATE:
            await updateNoteOnBackend(item.userId, item.noteId, payload);
            break;
          case Operation.DELETE:
            await deleteNoteOnBackend(item.userId, item.noteId);
            break;
          case Operation.TOGGLE_PIN:
            await togglePinOnBackend(item.userId, item.noteId, payload.pinned);
            break;

          default:
            return false;
        }

        await db.withTransactionAsync(async () => {
          await popQueue(item.id);

          await changeStatusToSynced(item.noteId, item.userId);
        });

        return true;
      } catch {
        return false;
      }
    },
    [db, changeStatusToSynced, popQueue]
  );

  const sync = useCallback(
    async (manual = false): Promise<SyncResult> => {
      if (!manual && !canSync) return "skipped";

      if (isSyncRunning) return "skipped";

      isSyncRunning = true;

      try {
        if (!user?.id) {
          return "failed";
        }
        const queue = await getQueue(user.id);
        if (queue.length === 0) return "already_synced";

        let allSynced = true;
        const blockedNoteIds = new Set<string>();

        for (const item of queue) {
          if (blockedNoteIds.has(item.noteId)) {
            allSynced = false;
            continue;
          }
          if (!manual && item.retryCount >= MAX_AUTO_RETRY_COUNT) {
            allSynced = false;
            blockedNoteIds.add(item.noteId);
            continue;
          }

          const success = await processQueueItem(item);

          if (!success) {
            allSynced = false;
            blockedNoteIds.add(item.noteId);

            if (item.retryCount < MAX_AUTO_RETRY_COUNT) {
              await incrementRetryCounter(item.id);
            }
          }
        }

        return allSynced ? "synced" : "failed";
      } catch {
        return "failed";
      } finally {
        isSyncRunning = false;
      }
    },
    [canSync, getQueue, processQueueItem, incrementRetryCounter, user?.id]
  );

  return { sync, canSync };
};

{/*$  npx tsc --noEmit
 npx knip
 npm test
 npm audit */}