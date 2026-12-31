import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Image,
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
import LibraryHeader from "../../src/components/photo/LibraryHeader";
import LibraryEmpty from "../../src/components/photo/LibraryEmpty";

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
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);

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
    if (!user?.id) return;
    try {
      await markRestoreHandled(user.id);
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

      if (useAuthStore.getState().user?.id === user.id) {
        setNotes(data);
        setLoadedUserId(user.id);
      }

      await markRestoreHandled(user.id);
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
      let active = true;
      const userId = user?.id;

      setNotes([]);
      setLoadedUserId(null);
      setLoading(true);
      setError(null);
      setRecentAsOf(Date.now());

      if (!userId) {
        setLoading(false);
        return () => {
          active = false;
        };
      }

      const fetchNotes = async () => {
        try {
          const data = await getNotes(user.id);

          if (active) {
            setNotes(data);
            setLoadedUserId(userId);
          }
        } catch {
          if (active) {
            setError("Something went wrong, unable to fetch notes.");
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
    }, [getNotes, user?.id])
  );

  const theme =
    selectedTheme === "system" ? deviceTheme ?? "light" : selectedTheme;
  const recentCutoff =
    recentAsOf === null ? null : recentAsOf - 7 * 24 * 60 * 60 * 1000;

  const currentNotes = loadedUserId === user?.id ? notes : [];

  const displayedNotes =
    filter === "Pinned"
      ? filterPinned(currentNotes)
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

      <PhotoGrid
        notes={loading || loadedUserId !== user?.id ? [] : displayedNotes}
        header={
          <LibraryHeader
            theme={theme}
            count={currentNotes.length}
            filter={filter}
            onFilterChange={(label) => {
              if (label === "Recent") {
                setRecentAsOf(Date.now());
              }

              setFilter(label);
            }}
          />
        }
        empty={<LibraryEmpty loading={loading} filter={filter} theme={theme} />}
        bottomPadding={insets.bottom + 72 + 16 + 24}
      />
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
    </Screen>
  );
};

export default Home;
