import { useCallback } from "react";
import { useSQLiteContext } from "expo-sqlite";
import * as Crypto from "expo-crypto";
import { QueueItem, NoteParam } from "../types/queue";
import { MAX_AUTO_RETRY_COUNT } from "./syncConfig";

export const useQueue = () => {
  const db = useSQLiteContext();

  const pushQueue = async ({
    noteId,
    userId,
    operation,
    payload,
  }: NoteParam) => {
    const id = Crypto.randomUUID();
    const now = Date.now();

    await db.runAsync(
      `INSERT INTO sync_queue
     (id, noteId, userId, operation, payload, createdAt, retryCount)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
      id,
      noteId,
      userId,
      operation,
      payload,
      now,
      0
    );

    return id;
  };

  const popQueue = useCallback(
    async (id: string) => {
      await db.runAsync(`DELETE FROM sync_queue WHERE id = ?`, id);
    },
    [db]
  );

  const getQueue = useCallback(
    async (userId: string): Promise<QueueItem[]> => {
      return await db.getAllAsync<QueueItem>(
        `SELECT * FROM sync_queue
       WHERE userId = ?
       ORDER BY createdAt ASC, rowid ASC`,
        [userId]
      );
    },
    [db]
  );

  const incrementRetryCounter = useCallback(
    async (id: string) => {
      await db.runAsync(
        `UPDATE sync_queue
         SET retryCount = retryCount + 1
         WHERE id = ?`,
        id
      );
    },
    [db]
  );

  const getFailedQueueItems = useCallback(
    async (userId: string): Promise<QueueItem[]> => {
      return await db.getAllAsync<QueueItem>(
        `SELECT *
       FROM sync_queue
       WHERE userId = ?
       AND retryCount >= ?
       ORDER BY createdAt ASC, rowid ASC`,
        [userId, MAX_AUTO_RETRY_COUNT]
      );
    },
    [db]
  );

  const getFailedQueueCount = useCallback(
    async (userId: string): Promise<number> => {
      const result = await db.getFirstAsync<{ count: number }>(
        `SELECT COUNT(*) AS count
       FROM sync_queue
       WHERE userId = ?
       AND retryCount >= ?`,
        [userId, MAX_AUTO_RETRY_COUNT]
      );

      return result?.count ?? 0;
    },
    [db]
  );

  return {
    pushQueue,
    popQueue,
    getQueue,
    incrementRetryCounter,
    getFailedQueueItems,
    getFailedQueueCount,
  };
};
