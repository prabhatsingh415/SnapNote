import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  Text,
  View,
  useColorScheme as useDeviceColorScheme,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import PhotoGrid from "../../src/components/photo/PhotoGrid";
import { useNotes } from "../../src/db/useNotes";
import { Note } from "../../src/types/note";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import useThemeStore from "../../src/store/themeStore";
import { filterPinned } from "../../src/utils";
import {
  Chip,
  Screen,
  Loader,
  EmptyIllustration,
  ErrorCard,
  ConfirmDialog,
} from "../../src/components/ui";
import useAuthStore from "../../src/store/AuthStore";
import { useRestoreEligibility } from "../../src/sync/useRestoreEligibility";
import { useRestoreNotes } from "../../src/sync/useRestoreNotes";
import { toast } from "../../src/store/toastStore";
import useRestoreStore from "../../src/store/RestoreStore";
import { useFailedBackupEligibility } from "../../src/sync/useFailedBackupEligibility";

const Home = () => {
  const insets = useSafeAreaInsets();
  const deviceTheme = useDeviceColorScheme();
  const router = useRouter();

  const selectedTheme = useThemeStore((state) => state.theme);
  const user = useAuthStore((state) => state.user);
  const isRestoring = useRestoreStore((state) => state.isRestoring);

  const startRestore = useRestoreStore((state) => state.startRestore);

  const finishRestore = useRestoreStore((state) => state.finishRestore);

  const { getNotes } = useNotes();
  const { restoreNow } = useRestoreNotes();
  const { isOnline, shouldShowRestorePopup, markRestoreHandled } =
    useRestoreEligibility();
  const { shouldShowFailedBackupPopup, markFailedBackupHandled } =
    useFailedBackupEligibility();

  const [notes, setNotes] = useState<Note[]>([]);
  const [filter, setFilter] = useState<string | null>("All");
  const [recentAsOf, setRecentAsOf] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [showRestorePopUp, setShowRestorePopUp] = useState<boolean>(false);
  const [showFailedBackupPopUp, setShowFailedBackupPopUp] =
    useState<boolean>(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      const checkForRestore = async () => {
        if (!user?.id || !isOnline) return;
        if (useRestoreStore.getState().isRestoring) {
          setShowRestorePopUp(false);
          return;
        }

        try {
          const shouldShow = await shouldShowRestorePopup(user.id);

          if (active && !useRestoreStore.getState().isRestoring) {
            setShowRestorePopUp(shouldShow);
          }
        } catch {}
      };

      checkForRestore();

      return () => {
        active = false;
      };
    }, [user?.id, isOnline, shouldShowRestorePopup])
  );

  useFocusEffect(
    useCallback(() => {
      let active = true;

      setShowFailedBackupPopUp(false);

      const checkForFailedBackup = async () => {
        if (!user?.id || isRestoring) return;

        try {
          const shouldShow = await shouldShowFailedBackupPopup(user.id);

          if (active) {
            setShowFailedBackupPopUp(shouldShow);
          }
        } catch {}
      };

      void checkForFailedBackup();

      return () => {
        active = false;
      };
    }, [user?.id, isRestoring, shouldShowFailedBackupPopup])
  );

  const handleFailedBackupCancellation = async () => {
    if (!user?.id) return;

    try {
      await markFailedBackupHandled(user.id);
      setShowFailedBackupPopUp(false);
    } catch {
      setError("Something went wrong. Please try again.");
    }
  };

  const handleFailedBackupConfirmation = async () => {
    if (!user?.id) return;

    try {
      await markFailedBackupHandled(user.id);
      setShowFailedBackupPopUp(false);

      router.push("/(tabs)/settings");
    } catch {
      setError("Something went wrong. Please try again.");
    }
  };

  const handleRestoreCancellation = async () => {
    try {
      await markRestoreHandled();
      setShowRestorePopUp(false);
    } catch {
      setError("Something went wrong. Please try again.");
    }
  };

  const handleRestoreConfirmation = async () => {
    if (!user?.id || !isOnline) return;

    const started = startRestore();

    if (!started) return;
    setShowRestorePopUp(false);

    try {
      const result = await restoreNow(async () => {
        const data = await getNotes(user.id);
        setNotes(data);
      });
      const data = await getNotes(user.id);
      setNotes(data);

      await markRestoreHandled();
      if (result.failed > 0) {
        toast.error(
          `${result.restored} restored, ${result.failed} failed. Retry from Settings.`
        );
      } else {
        toast.success(`${result.restored} notes restored successfully!`);
      }
    } catch {
      setError("Something went wrong. Failed to restore notes.");
      toast.error("Failed to restore notes. Please try again.");
    } finally {
      finishRestore();
    }
  };

  useFocusEffect(
    useCallback(() => {
      setRecentAsOf(Date.now());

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

  const theme =
    selectedTheme === "system" ? deviceTheme ?? "light" : selectedTheme;
  const recentCutoff =
    recentAsOf === null ? null : recentAsOf - 7 * 24 * 60 * 60 * 1000;
  const displayedNotes =
    filter === "Pinned"
      ? filterPinned(notes)
      : filter === "Recent"
      ? notes.filter(
          (note) =>
            recentCutoff !== null &&
            recentAsOf !== null &&
            note.createdAt >= recentCutoff &&
            note.createdAt <= recentAsOf
        )
      : notes;

  return (
    <Screen>
      {isRestoring && (
        <View className="mx-5 mt-2 mb-2 flex-row items-center justify-between rounded-xl bg-light-card p-3 dark:bg-dark-card">
          <Text className="font-bricolage-medium text-sm text-light-fg dark:text-dark-fg">
            Restoring your notes...
          </Text>

          <View className="flex-row items-center gap-4">
            <Text className="text-xs text-light-muted dark:text-dark-muted">
              Please wait
            </Text>

            <ActivityIndicator size={18} />
          </View>
        </View>
      )}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 72 + 16 + 24 }}
      >
        <View className="px-5">
          <View className="h-[44px] flex-row items-center justify-between">
            <Image
              source={
                theme === "dark"
                  ? require("../../assets/logo-dark-mode.png")
                  : require("../../assets/logo-light-mode.png")
              }
              resizeMode="contain"
              className="h-[40px] w-[150px]"
            />

            <View className="h-[44px] w-[44px] items-center justify-center rounded-full bg-light-fg dark:bg-dark-fg">
              <Text className="font-bricolage-bold text-[16px] text-light-bg dark:text-dark-bg">
                ME
              </Text>
            </View>
          </View>

          <Text className="mt-4 font-bricolage-bold text-[46px] leading-[46px] tracking-[-0.035em] text-light-fg dark:text-dark-fg">
            Library
          </Text>
          <Text className="mt-3 font-mono text-[12px] text-light-muted dark:text-dark-muted">
            {notes.length} notes · {notes.length} photos
          </Text>
        </View>
        <View className="mt-4 flex-row gap-2 px-5 pb-4">
          {["All", "Pinned", "Recent"].map((label) => (
            <Chip
              key={label}
              label={label}
              selected={filter === label}
              onPress={() => {
                if (label === "Recent") {
                  setRecentAsOf(Date.now());
                }
                setFilter(label);
              }}
            />
          ))}
        </View>
        {loading ? (
          <Loader message="Loading notes..." overlay className="mt-[300px]" />
        ) : filter === "Pinned" && displayedNotes.length === 0 ? (
          <View className="mt-12 flex-1 items-center justify-center px-5">
            <Text className="text-center font-bricolage-medium text-[16px] text-light-muted dark:text-dark-muted">
              No pinned notes yet
            </Text>
          </View>
        ) : filter === "Recent" && displayedNotes.length === 0 ? (
          <View className="mt-12 flex-1 items-center justify-center px-5">
            <Text className="text-center font-bricolage-medium text-[16px] text-light-muted dark:text-dark-muted">
              No recent notes
            </Text>
          </View>
        ) : displayedNotes.length > 0 ? (
          <PhotoGrid notes={displayedNotes} />
        ) : (
          <View className="mt-12 items-center px-5">
            <EmptyIllustration
              size={140}
              scheme={theme === "dark" ? "dark" : "light"}
            />

            <Text className="mt-6 text-center font-bricolage-bold text-[32px] leading-[36px] tracking-[-0.035em] text-light-fg dark:text-dark-fg">
              Your library is empty
            </Text>

            <Text className="mt-3 text-center font-bricolage-medium text-[16px] leading-6 text-light-muted dark:text-dark-muted">
              Add a photo and a line about it. It will show up here.
            </Text>
          </View>
        )}

        <ConfirmDialog
          visible={showFailedBackupPopUp && !showRestorePopUp}
          title="Some notes couldn't be backed up"
          message={
            "Some changes couldn't be backed up after multiple attempts.\n\nYou can review them from Settings."
          }
          cancelLabel="Not now"
          confirmLabel="Show"
          onCancel={handleFailedBackupCancellation}
          onConfirm={handleFailedBackupConfirmation}
          dismissOnBackdrop={false}
        />
        <ConfirmDialog
          visible={showRestorePopUp}
          title="Restore your old notes?"
          message={
            "We found your previously backed-up notes. Would you like to restore them now?\n\nNote: You can also restore them anytime from Settings."
          }
          cancelLabel="Not now"
          confirmLabel="Restore now"
          onCancel={handleRestoreCancellation}
          onConfirm={handleRestoreConfirmation}
          dismissOnBackdrop={false}
        />

        <ErrorCard
          visible={!!error}
          message={error ?? "Something went wrong !"}
          onClose={() => setError(null)}
        />
      </ScrollView>
    </Screen>
  );
};

export default Home;
