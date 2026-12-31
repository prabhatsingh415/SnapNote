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
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";

import { Screen, Loader, ErrorCard } from "../src/components/ui";
import { useNotes } from "../src/db/useNotes";
import { Note } from "../src/types/note";
import useAuthStore from "../src/store/AuthStore";

export default function FailedBackup() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const user = useAuthStore((state) => state.user);

  const { getFailedBackupNotes } = useNotes();

  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [exportingKey, setExportingKey] = useState<string | null>(null);

  const exportingRef = useRef(false);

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

  const openShareSheet = async (uri: string, mimeType: string) => {
    const available = await Sharing.isAvailableAsync();

    if (!available) {
      throw new Error("File sharing is not available.");
    }

    await Sharing.shareAsync(uri, {
      mimeType,
      dialogTitle: "Save your note outside the app",
    });
  };

  const handleExportPhoto = async (note: Note) => {
    if (exportingRef.current) return;

    exportingRef.current = true;
    setExportingKey(`${note.id}-photo`);

    try {
      if (!note.imageUri) {
        throw new Error("This note has no local photo.");
      }

      const sourceFile = new File(note.imageUri);

      if (!sourceFile.exists) {
        throw new Error(
          "The original photo is no longer available on this device."
        );
      }

      // Preserve the original file extension.
      // Copy the photo without recompressing it.
      const extension =
        sourceFile.name.split(".").pop()?.toLowerCase() || "jpg";

      const exportFile = new File(
        Paths.cache,
        `SnapNote-${note.id}-photo.${extension}`
      );

      if (exportFile.exists) {
        exportFile.delete();
      }

      sourceFile.copy(exportFile);

      await openShareSheet(
        exportFile.uri,
        sourceFile.type || "application/octet-stream"
      );
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Unable to export this photo."
      );
    } finally {
      exportingRef.current = false;
      setExportingKey(null);
    }
  };

  const handleExportText = async (note: Note) => {
    if (exportingRef.current) return;

    exportingRef.current = true;
    setExportingKey(`${note.id}-text`);

    try {
      const exportFile = new File(Paths.cache, `SnapNote-${note.id}-note.txt`);

      const content = [
        "SnapNote",
        "",
        `Title: ${note.title || "Untitled note"}`,
        "",
        "Description:",
        note.description || "No description",
      ].join("\n");

      if (exportFile.exists) {
        exportFile.delete();
      }

      exportFile.create();
      exportFile.write(content);

      await openShareSheet(exportFile.uri, "text/plain");
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Unable to export this note."
      );
    } finally {
      exportingRef.current = false;
      setExportingKey(null);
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
        {/* HEADER */}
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
            {/* WARNING */}
            <View className="mt-6 rounded-2xl bg-light-card p-4 dark:bg-dark-card">
              <View className="flex-row items-center gap-2">
                <CloudOff size={20} className="text-yellow-300" />

                <Text className="font-bricolage-bold text-[16px] text-light-fg dark:text-dark-fg">
                  Save before reinstalling
                </Text>
              </View>

              <Text className="mt-3 font-bricolage-medium text-[14px] leading-5 text-light-muted dark:text-dark-muted">
                These notes couldn't be backed up to the cloud. Export your
                photos and note text to Files, Drive, or another safe location
                before uninstalling or reinstalling the app.
              </Text>

              <Text className="mt-3 font-bricolage-medium text-[13px] leading-5 text-yellow-300">
                Opening the share sheet doesn't automatically save your files.
                Choose a destination and confirm the save.
              </Text>
            </View>

            {notes.length === 0 ? (
              /* EMPTY STATE */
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
              /* FAILED NOTES */
              <View className="mt-6 gap-3">
                <Text className="font-mono text-[12px] text-light-muted dark:text-dark-muted">
                  EXPORT YOUR LOCAL NOTES
                </Text>

                {notes.map((note) => (
                  <View
                    key={note.id}
                    className="gap-4 rounded-2xl bg-light-card p-4 dark:bg-dark-card"
                  >
                    {/* NOTE CONTENT */}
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

                    {/* EXPORT PHOTO */}
                    {note.imageUri && (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Export photo"
                        disabled={exportingKey !== null}
                        onPress={() => void handleExportPhoto(note)}
                        className="h-[48px] flex-row items-center justify-center gap-2 rounded-full border border-yellow-300"
                      >
                        <ImageIcon size={18} color="#FDE047" />

                        <Text className="font-bricolage-bold text-[15px] text-yellow-300">
                          {exportingKey === `${note.id}-photo`
                            ? "Opening..."
                            : "Export photo"}
                        </Text>
                      </Pressable>
                    )}

                    {/* EXPORT NOTE TEXT */}
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Export note text"
                      disabled={exportingKey !== null}
                      onPress={() => void handleExportText(note)}
                      className="h-[48px] flex-row items-center justify-center gap-2 rounded-full border border-light-fg/20 dark:border-dark-fg/20"
                    >
                      <FileText
                        size={18}
                        className="text-light-fg dark:text-dark-fg"
                      />

                      <Text className="font-bricolage-bold text-[15px] text-light-fg dark:text-dark-fg">
                        {exportingKey === `${note.id}-text`
                          ? "Opening..."
                          : "Export note text"}
                      </Text>
                    </Pressable>
                  </View>
                ))}
              </View>
            )}

            {/* FOOTER */}
            {notes.length > 0 && (
              <View className="mt-6 flex-row items-start gap-2">
                <Download
                  size={18}
                  className="text-light-muted dark:text-dark-muted"
                />

                <Text className="flex-1 font-bricolage-medium text-[12px] leading-5 text-light-muted dark:text-dark-muted">
                  Export both files for each note. Photos are shared separately
                  from note text.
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
