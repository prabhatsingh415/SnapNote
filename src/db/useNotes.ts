import { useCallback } from "react";
import { useSQLiteContext } from "expo-sqlite";
import * as Crypto from "expo-crypto";
import { Operation, SyncStatus } from "../types/migration";
import { useQueue } from "../sync/queue";
import { Note, StoredNote } from "../types/note";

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
    await db.runAsync(
      `UPDATE notes
     SET pinned = ?
     WHERE id = ? AND userId = ?`,
      pinned ? 1 : 0,
      id,
      userId
    );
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
       WHERE id = ? AND userId = ?`,
        SyncStatus.SYNCED,
        id,
        userId
      );
    },
    [db]
  );
  return {
    createNote,
    getNotes,
    getNoteById,
    setPinned,
    updateNote,
    deleteNote,
    changeStatusToSynced,
  };
};
