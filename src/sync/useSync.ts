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
} from "../api/notesApi";
import useSettingsStore from "../store/settingsStore";
import { useCallback } from "react";
import { SyncResult } from "../types/uiProp";

export const useSync = () => {
  const networkState = useNetworkState();
  const db = useSQLiteContext();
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
            await createNoteOnBackend(payload);
            break;
          case Operation.UPDATE:
            await updateNoteOnBackend(item.noteId, payload);
            break;
          case Operation.DELETE:
            await deleteNoteOnBackend(item.noteId);
            break;
        }

        await db.withTransactionAsync(async () => {
          if (
            item.operation === Operation.CREATE ||
            item.operation === Operation.UPDATE
          ) {
            await changeStatusToSynced(item.noteId);
          }
          await popQueue(item.id);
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

      try {
        const queue = await getQueue();
        if (queue.length === 0) return "already_synced";

        let allSynced = true;

        for (const item of queue) {
          const success = await processQueueItem(item);
          if (!success) {
            allSynced = false;
            await incrementRetryCounter(item.id);
          }
        }

        return allSynced ? "synced" : "failed";
      } catch {
        return "failed";
      }
    },
    [canSync, getQueue, processQueueItem, incrementRetryCounter]
  );

  return { sync, canSync };
};
