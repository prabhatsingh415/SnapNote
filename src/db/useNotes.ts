import { useCallback } from "react";
import { useSQLiteContext } from "expo-sqlite";
import * as Crypto from "expo-crypto";
import { Operation, SyncStatus } from "../types/migration";
import { useQueue } from "../sync/queue";
import { Note, StoredNote } from "../types/note";
import { MAX_AUTO_RETRY_COUNT } from "../sync/syncConfig";

const mapNote = (note: StoredNote): Note => ({
  ...note,
  pinned: note.pinned === 1,
});

export const useNotes = () => {
  const db = useSQLiteContext();
  const { pushQueue } = useQueue();

  // CREATE
  const createNote = async (note: {
    title: string;
    imageUri: string;
    description?: string;
    userId: string;
  }) => {
    if (!note.title.trim()) {
      throw new Error("Title is required");
    }

    if (!note.imageUri.trim()) {
      throw new Error("Image is required");
    }

    const id = Crypto.randomUUID();
    const now = Date.now();

    const payload = JSON.stringify({
      id,
      userId: note.userId,
      title: note.title,
      imageUri: note.imageUri,
      description: note.description ?? null,
      createdAt: now,
      updatedAt: now,
    });

    await db.withTransactionAsync(async () => {
      // Save note locally
      await db.runAsync(
        `INSERT INTO notes
          (id, userId, title, imageUri, description, status, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        id,
        note.userId,
        note.title,
        note.imageUri,
        note.description ?? null,
        SyncStatus.PENDING,
        now,
        now
      );

      // Add operation to sync queue
      await pushQueue({
        userId: note.userId,
        noteId: id,
        operation: Operation.CREATE,
        payload,
      });
    });

    return id;
  };

  // READ ALL
  const getNotes = useCallback(
    async (currUserId: string): Promise<Note[]> => {
      const notes = await db.getAllAsync<StoredNote>(
        `SELECT *
         FROM notes
         WHERE userId = ?
         ORDER BY createdAt DESC`,
        [currUserId]
      );
      return notes.map(mapNote);
    },
    [db]
  );

  // READ ONE
  const getNoteById = useCallback(
    async (id: string, userId: string): Promise<Note | null> => {
      const note = await db.getFirstAsync<StoredNote>(
        `SELECT * FROM notes
       WHERE id = ? AND userId = ?`,
        [id, userId]
      );

      return note ? mapNote(note) : null;
    },
    [db]
  );

  const setPinned = async (id: string, pinned: boolean, userId: string) => {
    await db.withTransactionAsync(async () => {
      const result = await db.runAsync(
        `UPDATE notes
        SET pinned = ?, status = ?
        WHERE id = ? AND userId = ?`,
        pinned ? 1 : 0,
        SyncStatus.PENDING,
        id,
        userId
      );

      if (result.changes === 0) {
        throw new Error("Note not found");
      }

      const payload = JSON.stringify({
        pinned,
      });

      await pushQueue({
        userId,
        noteId: id,
        operation: Operation.TOGGLE_PIN,
        payload,
      });
    });
  };

  // UPDATE
  const updateNote = async (
    id: string,
    note: {
      userId: string;
      title: string;
      imageUri: string;
      description?: string;
    }
  ) => {
    if (!note.title.trim()) {
      throw new Error("Title is required");
    }

    if (!note.imageUri.trim()) {
      throw new Error("Image is required");
    }

    const updatedAt = Date.now();

    const payload = JSON.stringify({
      id,
      title: note.title,
      imageUri: note.imageUri,
      description: note.description ?? null,
      updatedAt,
    });

    await db.withTransactionAsync(async () => {
      const result = await db.runAsync(
        `UPDATE notes
        SET title = ?,
        imageUri = ?,
        description = ?,
        status = ?,
        updatedAt = ?
        WHERE id = ? AND userId = ?`,
        note.title,
        note.imageUri,
        note.description ?? null,
        SyncStatus.PENDING,
        updatedAt,
        id,
        note.userId
      );

      if (result.changes === 0) {
        throw new Error("Note not found");
      }

      await pushQueue({
        userId: note.userId,
        noteId: id,
        operation: Operation.UPDATE,
        payload,
      });
    });
  };

  // DELETE
  const deleteNote = async (id: string, userId: string) => {
    await db.withTransactionAsync(async () => {
      const result = await db.runAsync(
        `DELETE FROM notes
         WHERE id = ? AND userId =?`,
        [id, userId]
      );

      if (result.changes === 0) {
        throw new Error("Note not found");
      }
      await pushQueue({
        userId: userId,
        noteId: id,
        operation: Operation.DELETE,
        payload: null,
      });
    });
  };

  const changeStatusToSynced = useCallback(
    async (id: string, userId: string) => {
      await db.runAsync(
        `UPDATE notes
       SET status = ?
       WHERE id = ?
       AND userId = ?
       AND NOT EXISTS (
         SELECT 1
         FROM sync_queue
         WHERE noteId = ?
         AND userId = ?
       )`,
        SyncStatus.SYNCED,
        id,
        userId,
        id,
        userId
      );
    },
    [db]
  );
  const insertRestoredNote = async (note: {
    id: string;
    userId: string;
    title: string;
    imageUri: string;
    description: string | null;
    createdAt: number;
    updatedAt: number;
    pinned: boolean;
  }): Promise<boolean> => {
    const result = await db.runAsync(
      `INSERT OR IGNORE INTO notes
      (id, userId, title, imageUri, description, status, createdAt, updatedAt, pinned)
     SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?
     WHERE NOT EXISTS (
       SELECT 1 FROM sync_queue
       WHERE noteId = ?
       AND userId = ?
       AND operation = ?
     )`,
      note.id,
      note.userId,
      note.title,
      note.imageUri,
      note.description,
      SyncStatus.SYNCED,
      note.createdAt,
      note.updatedAt,
      note.pinned ? 1 : 0,
      note.id,
      note.userId,
      Operation.DELETE
    );

    return result.changes > 0;
  };

  const getRestoreBlockedIds = useCallback(
    async (userId: string): Promise<Set<string>> => {
      const rows = await db.getAllAsync<{ id: string }>(
        `SELECT id FROM notes
       WHERE userId = ?

       UNION

       SELECT noteId AS id FROM sync_queue
       WHERE userId = ? AND operation = ?`,
        [userId, userId, Operation.DELETE]
      );

      return new Set(rows.map((row) => row.id));
    },
    [db]
  );

  const getFailedBackupNotes = useCallback(
    async (userId: string): Promise<Note[]> => {
      return await db.getAllAsync<Note>(
        `SELECT *
       FROM notes
       WHERE userId = ?
       AND id IN (
         SELECT noteId
         FROM sync_queue
         WHERE userId = ?
         AND retryCount >= ?
       )
       ORDER BY updatedAt DESC`,
        [userId, userId, MAX_AUTO_RETRY_COUNT]
      );
    },
    [db]
  );

  const clearUserData = async (userId: string) => {
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `DELETE FROM sync_queue WHERE userId = ?`,
      userId
    );

    await db.runAsync(
      `DELETE FROM notes WHERE userId = ?`,
      userId
    );
  });
};

  return {
    createNote,
    getNotes,
    getNoteById,
    setPinned,
    updateNote,
    deleteNote,
    changeStatusToSynced,
    insertRestoredNote,
    getRestoreBlockedIds,
    getFailedBackupNotes,
    clearUserData
  };
};
