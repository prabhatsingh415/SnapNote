import { useCallback, useState } from "react";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { useNotes } from "../../src/db/useNotes";
import { Note } from "../../src/types/note";
import NoteDetail from "../../src/components/note/NoteDetail";
import AppText from "../../src/components/general/AppText";
import { ErrorCard, Loader } from "../../src/components/ui";
import useAuthStore from "../../src/store/AuthStore";

export default function NoteDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const { getNoteById } = useNotes();
  const user = useAuthStore((state) => state.user);

  const [note, setNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setLoading(true);

      const loadNote = async () => {
        try {
          if (!id) {
            setNote(null);
            return;
          }
          if (!user?.id) {
            setError("Login first to check the note.");
            return;
          }

          const data = await getNoteById(id, user.id);
          if (active) setNote(data);
        } finally {
          if (active) setLoading(false);
        }
      };

      void loadNote();

      return () => {
        active = false;
      };
    }, [getNoteById, id, user?.id])
  );

  if (loading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-light-bg dark:bg-dark-bg">
        <Loader message="Loading note..." overlay />
      </SafeAreaView>
    );
  }

  if (!note || error) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-light-bg dark:bg-dark-bg">
        {error ? (
          <ErrorCard
            visible={!!error}
            message={error ?? "Login to check the note."}
            onClose={() => setError(null)}
          />
        ) : (
          <AppText>Note not found</AppText>
        )}
      </SafeAreaView>
    );
  }

  return (
    <NoteDetail
      note={note}
      onBack={() => router.back()}
      onEdit={() =>
        router.push({
          pathname: "/create/new-note",
          params: { noteId: note.id },
        })
      }
    />
  );
}
