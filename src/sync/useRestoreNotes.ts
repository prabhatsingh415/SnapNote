import { downloadNotePhoto, fetchNotesFromBackend } from "../api/notesApi";
import { useNotes } from "../db/useNotes";
import useAuthStore from "../store/AuthStore";
import { RestoreResult } from "../types/note";
import { saveRestoredImagePermanently } from "../utils/saveRestoredImagePermanently";

const isFatalRestoreError = (error: unknown) => {
  const message = error instanceof Error ? error.message : "";

  return ["User mismatch", "Not signed in", "Not authenticated"].includes(
    message
  );
};

export const useRestoreNotes = () => {
  const user = useAuthStore((state) => state.user);
  const { insertRestoredNote, getRestoreBlockedIds } = useNotes();

  const restoreNow = async (
    onNoteRestored?: () => Promise<void>
  ): Promise<RestoreResult> => {
    if (!user?.id) {
      throw new Error("Not signed in");
    }

    const userId = user.id;
    const backendNotes = await fetchNotesFromBackend(userId);

    const result: RestoreResult = {
      total: backendNotes.length,
      restored: 0,
      skipped: 0,
      failed: 0,
      failedIds: [],
    };

    const blockedIds = await getRestoreBlockedIds(userId);

    for (const note of backendNotes) {
      if (note.user_id !== userId) {
        throw new Error("User mismatch");
      }

      if (blockedIds.has(note.id)) {
        result.skipped++;
        continue;
      }

      try {
        const bytes = await downloadNotePhoto(userId, note.id, note.image_path);

        const imageUri = await saveRestoredImagePermanently(note.id, bytes);

        const inserted = await insertRestoredNote({
          id: note.id,
          userId,
          title: note.title,
          description: note.description,
          imageUri,
          createdAt: new Date(note.created_at).getTime(),
          updatedAt: new Date(note.updated_at).getTime(),
        });

        if (inserted) {
          result.restored++;
          blockedIds.add(note.id);

          try {
            await onNoteRestored?.();
          } catch {}
        } else {
          result.skipped++;
        }
      } catch (error) {
        if (isFatalRestoreError(error)) {
          throw error;
        }

        result.failed++;
        result.failedIds.push(note.id);
      }
    }
    return result;
  };

  return { restoreNow };
};
