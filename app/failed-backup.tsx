import { useCallback, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColorScheme } from "nativewind";
import { ArrowLeft, CloudOff } from "lucide-react-native";

import { Screen, Loader, ErrorCard } from "../src/components/ui";
import IconButton from "../src/components/ui/IconButton";
import EmptyIllustration from "../src/components/ui/EmptyIllustration";
import FailedNoteCard from "../src/components/note/FailedNoteCard";
import { useShareNote } from "../src/hooks/useShareNote";
import { useNotes } from "../src/db/useNotes";
import { Note } from "../src/types/note";
import useAuthStore from "../src/store/AuthStore";

export default function FailedBackup() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colorScheme } = useColorScheme();
  const scheme = colorScheme === "dark" ? "dark" : "light";

  const userId = useAuthStore((state) => state.user?.id);
  const { getFailedBackupNotes } = useNotes();
  const { shareNote, isSharing } = useShareNote();

  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      if (!userId) {
        setNotes([]);
        setLoading(false);
        return;
      }

      setError(null);
      setLoading(true);

      const fetchFailedNotes = async () => {
        try {
          setLoading(true);
          const data = await getFailedBackupNotes(userId);
          if (active) setNotes(data);
        } catch {
          if (active)
            setError("We couldn't load these notes. Please try again.");
        } finally {
          if (active) setLoading(false);
        }
      };

      void fetchFailedNotes();

      return () => {
        active = false;
      };
    }, [userId, getFailedBackupNotes])
  );

  const handleExport = async (note: Note) => {
    if (isSharing) return;

    try {
      await shareNote(note);
    } catch {
      setError("We couldn't export this note. Please try again.");
    }
  };

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
        className="px-5"
      >
        <IconButton label="Go back" onPress={() => router.back()}>
          <ArrowLeft
            size={22}
            strokeWidth={1.9}
            color={scheme === "dark" ? "#F1EFE8" : "#16150F"}
          />
        </IconButton>

        <Text className="mt-4 font-bricolage-bold text-[46px] leading-[46px] tracking-[-0.035em] text-light-fg dark:text-dark-fg">
          Failed backups
        </Text>

        <Text className="mt-3 font-mono text-[12px] text-light-muted dark:text-dark-muted">
          {notes.length} {notes.length === 1 ? "note" : "notes"} not backed up
        </Text>

        {loading ? (
          <View className="mt-24 items-center">
            <Loader message="Loading..." />
          </View>
        ) : (
          <>
            <View className="mt-6 rounded-[22px] bg-light-card p-4 dark:bg-dark-card">
              <View className="flex-row items-center">
                <View className="h-10 w-10 items-center justify-center rounded-full bg-accent">
                  <CloudOff size={20} strokeWidth={1.9} color="#0F100D" />
                </View>
                <Text className="ml-3 font-bricolage-bold text-[17px] text-light-fg dark:text-dark-fg">
                  Save before reinstalling
                </Text>
              </View>

              <Text className="mt-3 font-bricolage-medium text-[14px] leading-5 text-light-body dark:text-dark-body">
                These notes couldn&apos;t be backed up to the cloud. Export them
                to Files, Drive or another safe place before you uninstall the
                app.
              </Text>

              <Text className="mt-3 font-mono text-[11px] leading-4 text-light-muted dark:text-dark-muted">
                Opening the share sheet doesn&apos;t save anything. Pick a
                destination and confirm.
              </Text>
            </View>

            {notes.length === 0 ? (
              <View className="mt-14 items-center px-5">
                <EmptyIllustration scheme={scheme} size={110} />

                <Text className="mt-6 text-center font-bricolage-bold text-[24px] text-light-fg dark:text-dark-fg">
                  Nothing to export
                </Text>

                <Text className="mt-2 text-center font-bricolage-medium text-[14px] leading-5 text-light-muted dark:text-dark-muted">
                  All your notes are backed up, or the waiting items have no
                  local note.
                </Text>
              </View>
            ) : (
              <View className="mt-6">
                <Text className="mb-2 font-mono text-[11px] text-light-muted dark:text-dark-muted">
                  EXPORT YOUR LOCAL NOTES
                </Text>

                {notes.map((note) => (
                  <View key={note.id} className="mb-3">
                    <FailedNoteCard
                      note={note}
                      busy={isSharing}
                      onExport={() => void handleExport(note)}
                    />
                  </View>
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>

      <ErrorCard
        visible={!!error}
        message={error ?? ""}
        onClose={() => setError(null)}
      />
    </Screen>
  );
}
