import { Image, Modal, Pressable, ScrollView, Text, View } from "react-native";
import { ChevronRight } from "lucide-react-native";
import {
  Screen,
  SegmentedControl,
  Switch,
  ErrorCard,
  ConfirmDialog,
  Loader,
} from "../../src/components/ui";
import SettingsGroup from "../../src/components/settings/SettingsGroup";
import SettingsRow from "../../src/components/settings/SettingsRow";
import useThemeStore from "../../src/store/themeStore";
import useSettingsStore from "../../src/store/settingsStore";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { supabase } from "../../src/utils";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import useAuthStore from "../../src/store/AuthStore";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { useSync } from "../../src/sync/useSync";
import { toast } from "../../src/store/toastStore";

import { useRestoreNotes } from "../../src/sync/useRestoreNotes";
import { useRestoreEligibility } from "../../src/sync/useRestoreEligibility";
import useRestoreStore from "../../src/store/RestoreStore";
import { useQueue } from "../../src/sync/queue";
import { useNotes } from "../../src/db/useNotes";

export default function Settings() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { sync } = useSync();
  const { getFailedQueueCount } = useQueue();

  const { clearUserData } = useNotes();

  const userId = useAuthStore((state) => state.user?.id);
  const user = useAuthStore((state) => state.user);

  const {
    autoSync,
    wifiOnly,
    saveToGallery,
    compressPhotos,
    photoQuality,
    setAutoSync,
    setWifiOnly,
    setSaveToGallery,
    setCompressPhotos,
    setPhotoQuality,
  } = useSettingsStore();
  const { theme, setTheme } = useThemeStore();

  const { restoreNow } = useRestoreNotes();
  const { isOnline, getMissingRestoreCount, markRestoreHandled } =
    useRestoreEligibility();

  const isRestoring = useRestoreStore((state) => state.isRestoring);
  const startRestore = useRestoreStore((state) => state.startRestore);
  const finishRestore = useRestoreStore((state) => state.finishRestore);

  const [error, setError] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [showSyncInfo, setShowSyncInfo] = useState<boolean>(false);
  const [showRestoreBtn, setShowRestoreBtn] = useState<boolean>(false);
  const [failedBackupCount, setFailedBackupCount] = useState<number>(0);
  const [confirmationAction, setConfirmationAction] = useState<
    "logout" | "delete" | null
  >(null);

  const [deleting, setDeleting] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const accountDeleted = useRef(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      const checkRestore = async () => {
        if (!userId || !isOnline) return;

        try {
          const count = await getMissingRestoreCount(userId);

          if (active) {
            setShowRestoreBtn(count > 0);
          }
        } catch {}
      };

      checkRestore();

      return () => {
        active = false;
      };
    }, [userId, isOnline, getMissingRestoreCount])
  );

  useFocusEffect(
    useCallback(() => {
      let active = true;

      const checkFailedBackups = async () => {
        if (!userId) {
          setFailedBackupCount(0);
          return;
        }

        try {
          const count = await getFailedQueueCount(userId);

          if (active) {
            setFailedBackupCount(count);
          }
        } catch {}
      };

      void checkFailedBackups();

      return () => {
        active = false;
      };
    }, [userId, getFailedQueueCount])
  );

  const photo = user?.user_metadata?.avatar_url || user?.user_metadata?.picture;

  const handleLogout = async () => {
    if (loggingOut || deleting || !userId) return;
    try {
      setLoggingOut(true);
      const { error } = await supabase.auth.signOut();
      await GoogleSignin.signOut();
      if (error) throw error;
    } catch {
      setError("Failed to log out. Please try again.");
      return;
    } finally {
      setLoggingOut(false);
    }
  };

  const handleManualSync = async () => {
    setSyncError(null);

    try {
      setSyncing(true);

      const result = await sync(true);

      if (result === "already_synced") {
        toast.info("All your notes are already synced!");
      } else if (result === "synced") {
        toast.success("Notes synced successfully!");
      } else if (result === "skipped") {
        toast.info("Sync is already running.");
      } else {
        setSyncError("Failed to sync. Please try again.");
      }
    } catch {
      setSyncError("Failed to sync. Please try again.");
    } finally {
      setSyncing(false);
      setShowSyncInfo(false);
    }
  };

  const handleRestore = async () => {
    if (!userId || !isOnline) return;

    const started = startRestore();

    if (!started) return;

    try {
      const result = await restoreNow();

      const count = await getMissingRestoreCount(userId);

      setShowRestoreBtn(count > 0);

      await markRestoreHandled(userId);

      if (result.failed > 0) {
        toast.error(
          `${result.restored} restored, ${result.failed} failed. Please retry.`
        );
      } else {
        toast.success(`${result.restored} notes restored successfully!`);
      }
    } catch {
      setError("Something went wrong. Failed to restore notes.");
    } finally {
      finishRestore();
    }
  };

  const handleDeleteAccount = async () => {
    if (deleting || !userId) return;

    try {
      setDeleting(true);
      setError(null);

      if (!accountDeleted.current) {
        const { data, error } = await supabase.functions.invoke(
          "delete-account"
        );

        if (error) throw error;
        if (!data?.success) {
          throw new Error("Account deletion failed");
        }

        accountDeleted.current = true;
      }

      await clearUserData(userId);

      const { error: signOutError } = await supabase.auth.signOut({
        scope: "local",
      });

      if (signOutError) {
        setError("Account deleted, but local sign-out failed.");
        return;
      }

      await GoogleSignin.signOut().catch(() => {});
    } catch {
      setError(
        accountDeleted.current
          ? "Account deleted. Local cleanup failed. Please retry."
          : "Failed to delete account. Please try again."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Screen>
      {(deleting || loggingOut) && (
        <Loader
          message={deleting ? "Deleting account..." : "Logging out..."}
          overlay
        />
      )}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 72 + 16 + 24 }}
        className="px-5"
      >
        <Text className="font-bricolage-bold text-[46px] leading-[46px] tracking-[-0.035em] text-light-fg dark:text-dark-fg">
          Settings
        </Text>

        <SettingsGroup title="ACCOUNT">
          <View className="items-center py-4 border-b border-light-line px-5 dark:border-dark-line ">
            {!true ? (
              <Image
                source={{ uri: photo }}
                resizeMode="cover"
                className="h-[85px] w-[85px] rounded-full"
              />
            ) : (
              <Image
                source={require("../../assets/default-avatar.png")}
                resizeMode="cover"
                className="h-[85px] w-[85px] rounded-full"
              />
            )}
          </View>
          <SettingsRow
            label="Name"
            value={user?.user_metadata?.full_name ?? user?.user_metadata?.name}
          />
          <SettingsRow label="Email" value={user?.email} />
        </SettingsGroup>

        <SettingsGroup title="APPEARANCE">
          <View className="p-3">
            <SegmentedControl
              value={theme}
              onChange={setTheme}
              segments={[
                { value: "light", label: "Light" },
                { value: "dark", label: "Dark" },
                { value: "system", label: "System" },
              ]}
            />
          </View>
        </SettingsGroup>

        <SettingsGroup title="SYNC">
          <SettingsRow
            label="Auto sync"
            accessory={
              <Switch
                label="Auto sync"
                value={autoSync}
                onValueChange={setAutoSync}
              />
            }
          />
          <SettingsRow
            label="WiFi only"
            value={wifiOnly ? "On" : "5hr on cellular"}
            accessory={
              <Switch
                label="WiFi only"
                value={wifiOnly}
                onValueChange={setWifiOnly}
              />
            }
          />
          {failedBackupCount > 0 && (
            <SettingsRow
              label="Failed backups"
              value={`${failedBackupCount}`}
              onPress={() => router.push("/failed-backup")}
              accessory={
                <ChevronRight
                  size={20}
                  className="text-light-muted dark:text-dark-muted"
                />
              }
            />
          )}
        </SettingsGroup>

        <SettingsGroup title="STORAGE">
          <SettingsRow
            label="Compress photos"
            accessory={
              <Switch
                label="Compress photos"
                value={compressPhotos}
                onValueChange={setCompressPhotos}
              />
            }
          />
          {compressPhotos && (
            <View className="p-3">
              <Text className="mb-2 text-[13px] font-medium text-light-muted dark:text-dark-muted">
                Photo quality
              </Text>
              <SegmentedControl
                value={photoQuality}
                onChange={setPhotoQuality}
                segments={[
                  { value: "low", label: "Low" },
                  { value: "medium", label: "Med" },
                  { value: "high", label: "High" },
                ]}
              />
            </View>
          )}
          <SettingsRow
            label="Save to gallery"
            accessory={
              <Switch
                label="Save to gallery"
                value={saveToGallery}
                onValueChange={setSaveToGallery}
              />
            }
          />
        </SettingsGroup>

        <SettingsGroup title="ABOUT">
          <SettingsRow label="Version" value="1.0.0" />
          <SettingsRow
            label="Terms"
            onPress={() => router.push("/legal/terms")}
            accessory={
              <ChevronRight
                size={20}
                className="text-light-muted dark:text-dark-muted"
              />
            }
          />
          <SettingsRow
            label="Privacy Policy"
            onPress={() => router.push("/legal/privacy")}
            accessory={
              <ChevronRight
                size={20}
                className="text-light-muted dark:text-dark-muted"
              />
            }
          />
        </SettingsGroup>

        {showRestoreBtn && (
          <Pressable
            disabled={isRestoring || !isOnline}
            onPress={handleRestore}
            className="rounded-full bg-green-300 p-4 items-center"
          >
            <Text className="font-bricolage-bold text-black">
              {isRestoring ? "Restoring..." : "Restore"}
            </Text>
          </Pressable>
        )}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sync Now"
          disabled={syncing}
          onPress={handleManualSync}
          className="h-[48px] items-center justify-center rounded-full border border-yellow-300 my-8"
        >
          <Text className="font-bricolage-bold text-[16px] text-yellow-300 ">
            {syncing ? "Syncing..." : "Sync Now"}
          </Text>
        </Pressable>

        <Pressable
          disabled={deleting || loggingOut}
          accessibilityRole="button"
          accessibilityLabel="Log out"
          onPress={() => setConfirmationAction("logout")}
          className="h-[48px] items-center justify-center rounded-full border border-light-dangerLine dark:border-dark-dangerLine"
        >
          <Text className="font-bricolage-bold text-[16px] text-light-danger dark:text-dark-danger">
            Log out
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Delete Account"
          disabled={deleting || loggingOut}
          onPress={() => setConfirmationAction("delete")}
          className="mt-3 h-[48px] items-center justify-center rounded-full border border-light-dangerLine dark:border-dark-dangerLine"
        >
          <Text className="font-bricolage-bold text-[16px] text-light-danger dark:text-dark-danger">
            {deleting ? "Deleting..." : "Delete Account"}
          </Text>
        </Pressable>
      </ScrollView>
      <ErrorCard
        visible={!!error || !!syncError}
        message={error ?? syncError ?? ""}
        onClose={() => {
          setError(null);
          setSyncError(null);
        }}
      />

      <ConfirmDialog
        visible={confirmationAction !== null}
        title={confirmationAction === "delete" ? "Delete account?" : "Log out?"}
        message={
          confirmationAction === "delete"
            ? "This will permanently delete your account and associated data. This action cannot be undone."
            : "Have you synced your notes? Any changes that haven't been backed up may be lost when you log out."
        }
        cancelLabel="Cancel"
        confirmLabel={
          confirmationAction === "delete" ? "Delete Account" : "Log out"
        }
        onCancel={() => setConfirmationAction(null)}
        onConfirm={() => {
          const action = confirmationAction;
          setConfirmationAction(null);

          if (action === "logout") {
            void handleLogout();
          }

          if (action === "delete") {
            void handleDeleteAccount();
          }
        }}
        dismissOnBackdrop={true}
      />

      <Modal
        visible={showSyncInfo}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSyncInfo(false)}
      >
        <View className="flex-1 justify-center bg-black/60 px-6">
          <View className="rounded-3xl bg-light-sheet dark:bg-dark-sheet p-6 gap-4">
            <Text className="text-xl font-bricolage-bold text-light-fg dark:text-dark-fg">
              Syncing your notes
            </Text>

            <Text className="text-light-fg dark:text-dark-fg">
              This may take a moment. You can continue working on your notes.
            </Text>

            <Pressable
              onPress={() => setShowSyncInfo(false)}
              className="rounded-full bg-yellow-300 p-4 items-center"
            >
              <Text className="font-bricolage-bold text-black">
                Continue working
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}
