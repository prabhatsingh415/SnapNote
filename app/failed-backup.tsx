import { useCallback, useRef, useState } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ArrowLeft,
  CloudOff,
  Download,
  FileText,
  Image as ImageIcon,
} from "lucide-react-native";
import { useShareNote } from "../src/hooks/useShareNote";
import { Screen, Loader, ErrorCard } from "../src/components/ui";
import { useNotes } from "../src/db/useNotes";
import { Note } from "../src/types/note";
import useAuthStore from "../src/store/AuthStore";

export default function FailedBackup() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const user = useAuthStore((state) => state.user);

  const { getFailedBackupNotes } = useNotes();
  const { shareNote, isSharing } = useShareNote();

  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      const fetchFailedNotes = async () => {
        if (!user?.id) {
          setNotes([]);
          setLoading(false);
          return;
        }

        try {
          setLoading(true);
          setError(null);

          const data = await getFailedBackupNotes(user.id);

          if (active) {
            setNotes(data);
          }
        } catch {
          if (active) {
            setError("Unable to load failed backups.");
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      };

      void fetchFailedNotes();

      return () => {
        active = false;
      };
    }, [user?.id, getFailedBackupNotes])
  );

  const handleExport = async (note: Note) => {
    try {
      await shareNote(note);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Unable to export note."
      );
    }
  };

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: insets.bottom + 32,
        }}
        className="px-5"
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => router.back()}
          className="h-11 w-11 items-center justify-center rounded-full bg-light-card dark:bg-dark-card"
        >
          <ArrowLeft size={22} className="text-light-fg dark:text-dark-fg" />
        </Pressable>

        <Text className="mt-4 font-bricolage-bold text-[46px] leading-[46px] tracking-[-0.035em] text-light-fg dark:text-dark-fg">
          Failed backups
        </Text>

        <Text className="mt-3 font-mono text-[12px] text-light-muted dark:text-dark-muted">
          {notes.length} local notes available
        </Text>

        {loading ? (
          <Loader message="Loading failed backups..." className="mt-32" />
        ) : (
          <>
            <View className="mt-6 rounded-2xl bg-light-card p-4 dark:bg-dark-card">
              <View className="flex-row items-center gap-2">
                <CloudOff size={20} className="text-yellow-300" />

                <Text className="font-bricolage-bold text-[16px] text-light-fg dark:text-dark-fg">
                  Save before reinstalling
                </Text>
              </View>

              <Text className="mt-3 font-bricolage-medium text-[14px] leading-5 text-light-muted dark:text-dark-muted">
                These notes couldn't be backed up to the cloud. Export your
                complete notes to Files, Drive, or another safe location before
                uninstalling or reinstalling the app.
              </Text>

              <Text className="mt-3 font-bricolage-medium text-[13px] leading-5 text-yellow-300">
                Opening the share sheet doesn't automatically save your files.
                Choose a destination and confirm the save.
              </Text>
            </View>

            {notes.length === 0 ? (
              <View className="mt-16 items-center justify-center px-5">
                <CloudOff
                  size={40}
                  className="text-light-muted dark:text-dark-muted"
                />

                <Text className="mt-5 text-center font-bricolage-bold text-[24px] text-light-fg dark:text-dark-fg">
                  No local notes available
                </Text>

                <Text className="mt-3 text-center font-bricolage-medium text-[14px] leading-5 text-light-muted dark:text-dark-muted">
                  There are no available local notes in this backup list. Some
                  failed operations may not have an existing local note.
                </Text>
              </View>
            ) : (
              <View className="mt-6 gap-3">
                <Text className="font-mono text-[12px] text-light-muted dark:text-dark-muted">
                  EXPORT YOUR LOCAL NOTES
                </Text>

                {notes.map((note) => (
                  <View
                    key={note.id}
                    className="gap-4 rounded-2xl bg-light-card p-4 dark:bg-dark-card"
                  >
                    <View className="flex-row items-center gap-4">
                      {note.imageUri ? (
                        <Image
                          source={{ uri: note.imageUri }}
                          resizeMode="cover"
                          className="h-[72px] w-[72px] rounded-xl"
                        />
                      ) : (
                        <View className="h-[72px] w-[72px] items-center justify-center rounded-xl bg-light-bg dark:bg-dark-bg">
                          <CloudOff
                            size={22}
                            className="text-light-muted dark:text-dark-muted"
                          />
                        </View>
                      )}

                      <View className="flex-1 gap-1">
                        <Text
                          numberOfLines={1}
                          className="font-bricolage-bold text-[16px] text-light-fg dark:text-dark-fg"
                        >
                          {note.title || "Untitled note"}
                        </Text>

                        <Text
                          numberOfLines={2}
                          className="font-bricolage-medium text-[13px] leading-5 text-light-muted dark:text-dark-muted"
                        >
                          {note.description || "No description"}
                        </Text>

                        <Text className="font-mono text-[11px] text-yellow-300">
                          Not backed up
                        </Text>
                      </View>
                    </View>

                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Export complete note"
                      disabled={isSharing}
                      onPress={() => void handleExport(note)}
                      className="h-[48px] flex-row items-center justify-center gap-2 rounded-full border border-yellow-300"
                    >
                      <FileText size={18} color="#FDE047" />

                      <Text className="font-bricolage-bold text-[15px] text-yellow-300">
                        {isSharing ? "Opening..." : "Export complete note"}
                      </Text>
                    </Pressable>
                  </View>
                ))}
              </View>
            )}

            {notes.length > 0 && (
              <View className="mt-6 flex-row items-start gap-2">
                <Download
                  size={18}
                  className="text-light-muted dark:text-dark-muted"
                />

                <Text className="flex-1 font-bricolage-medium text-[12px] leading-5 text-light-muted dark:text-dark-muted">
                  Export each note as a single PDF containing its photo, title
                  and description.
                </Text>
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
