import { useCallback, useState } from "react";
import { Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import PhotoGrid from "../../src/components/photo/PhotoGrid";
import {
  SearchField,
  Screen,
  Loader,
  ErrorCard,
} from "../../src/components/ui";
import { useNotes } from "../../src/db/useNotes";
import { Note } from "../../src/types/note";
import useAuthStore from "../../src/store/AuthStore";

export default function Search() {
  const insets = useSafeAreaInsets();

  const { getNotes } = useNotes();

  const userId = useAuthStore((state) => state.user?.id);

  const [query, setQuery] = useState<string>("");
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      setLoading(true);
      setError(null);
      setLoadedUserId(null);

      if (!userId) {
        setNotes([]);
        setLoading(false);

        return () => {
          active = false;
        };
      }

      const fetchNotes = async () => {
        try {
          const data = await getNotes(userId);

          if (active) {
            setNotes(data);
            setLoadedUserId(userId);
          }
        } catch {
          if (active) {
            setError("Something went wrong, unable to search notes.");
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      };

      void fetchNotes();

      return () => {
        active = false;
      };
    }, [getNotes, userId])
  );

  const trimmedQuery = query.trim();
  const normalizedQuery = trimmedQuery.toLowerCase();

  const currentNotes = loadedUserId === userId ? notes : [];

  const matchingNotes = currentNotes.filter(
    (note) =>
      note.title.toLowerCase().includes(normalizedQuery) ||
      (note.description ?? "").toLowerCase().includes(normalizedQuery)
  );

  return (
    <Screen>
      <View className="flex-1">
        <PhotoGrid
          notes={trimmedQuery && !loading ? matchingNotes : []}
          bottomPadding={insets.bottom + 72 + 16 + 24}
          header={
            <View className="mb-5 px-[5px]">
              <Text className="font-bricolage-bold text-[46px] leading-[46px] tracking-[-0.035em] text-light-fg dark:text-dark-fg">
                Search
              </Text>

              <SearchField
                value={query}
                onChangeText={setQuery}
                autoFocus
                className="mt-4"
              />
            </View>
          }
          empty={
            !trimmedQuery ? (
              <View className="mt-12 items-center justify-center px-[5px]">
                <Text className="text-center font-bricolage-medium text-[16px] text-light-muted dark:text-dark-muted">
                  Search by title or description
                </Text>
              </View>
            ) : loading ? (
              <Loader
                message="Searching for your Note..."
                overlay
                className="mb-[150px]"
              />
            ) : (
              <View className="mt-12 items-center justify-center px-[5px]">
                <Text className="text-center font-bricolage-medium text-[16px] text-light-muted dark:text-dark-muted">
                  No notes match &quot;{trimmedQuery}&quot;
                </Text>
              </View>
            )
          }
        />

        <ErrorCard
          visible={!!error}
          message={error ?? "Something went wrong !"}
          onClose={() => setError(null)}
        />
      </View>
    </Screen>
  );
}
