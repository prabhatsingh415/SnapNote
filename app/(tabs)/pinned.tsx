import { useCallback, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import PhotoGrid from "../../src/components/photo/PhotoGrid";
import { ErrorCard, Loader, Screen } from "../../src/components/ui";
import { useNotes } from "../../src/db/useNotes";
import { Note } from "../../src/types/note";
import { filterPinned } from "../../src/utils";
import useAuthStore from "../../src/store/AuthStore";

export default function PinnedNotes() {
  const { getNotes } = useNotes();
  const insets = useSafeAreaInsets();
  const user = useAuthStore((state) => state.user);
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const pinnedNotes = filterPinned(notes);
  useFocusEffect(
    useCallback(() => {
      if (!user?.id) {
        setNotes([]);
        setLoading(false);
        return;
      }

      const fetchNotes = async () => {
        try {
          const data = await getNotes(user.id);
          setNotes(data);
        } catch {
          setError("Something went wrong, unable to fetch notes.");
        } finally {
          setLoading(false);
        }
      };

      void fetchNotes();
    }, [getNotes, user?.id])
  );

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexGrow: 1,
          paddingBottom: insets.bottom + 72 + 16 + 24,
        }}
      >
        <View className="px-5 my-5 mb-8">
          <Text className="font-bricolage-bold text-[46px] leading-[46px] tracking-[-0.035em] text-light-fg dark:text-dark-fg">
            Pinned
          </Text>
        </View>
        {loading ? (
          <Loader message="Loading notes..." overlay />
        ) : pinnedNotes.length > 0 ? (
          <PhotoGrid notes={pinnedNotes} />
        ) : (
          <View className="flex-1 items-center justify-center px-5">
            <Text className="text-center font-bricolage-bold text-[28px] text-light-fg dark:text-dark-fg">
              No pinned notes yet
            </Text>
            <Text className="mt-3 text-center font-bricolage-medium text-[16px] leading-6 text-light-muted dark:text-dark-muted">
              Open a note and tap the bookmark to pin it.
            </Text>
          </View>
        )}
        <ErrorCard
          visible={!!error}
          message={error ?? "Something went wrong !"}
          onClose={() => setError(null)}
        />
      </ScrollView>
    </Screen>
  );
}
