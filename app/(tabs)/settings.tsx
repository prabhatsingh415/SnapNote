import { Pressable, ScrollView, Text, View } from "react-native";
import { ChevronRight } from "lucide-react-native";

import Screen from "../../src/components/ui/Screen";
import SettingsGroup from "../../src/components/settings/SettingsGroup";
import SettingsRow from "../../src/components/settings/SettingsRow";
import SegmentedControl from "../../src/components/ui/SegmentedControl";
import Switch from "../../src/components/ui/Switch";
import useThemeStore from "../../src/store/themeStore";
import useSettingsStore from "../../src/store/settingsStore";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { supabase } from "../../src/utils/supabase";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import useAuthStore from "../../src/store/AuthStore";
import { useRouter } from "expo-router";

export default function Settings() {
  const { theme, setTheme } = useThemeStore();
  const user = useAuthStore((state) => state.session?.user);
  const router = useRouter();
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
  const insets = useSafeAreaInsets();

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      await GoogleSignin.signOut();
      if (error) throw error;
    } catch (error) {
      console.log("Logout error:", error);
    }
  };

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 72 + 16 + 24 }}
        className="px-5"
      >
        <Text className="font-bricolage-bold text-[46px] leading-[46px] tracking-[-0.035em] text-light-fg dark:text-dark-fg">
          Settings
        </Text>

        {/* ACCOUNT */}
        <SettingsGroup title="ACCOUNT">
          <SettingsRow
            label="Name"
            value={user?.user_metadata?.full_name ?? user?.user_metadata?.name}
          />
          <SettingsRow label="Email" value={user?.email} />
        </SettingsGroup>

        {/* APPEARANCE */}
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

        {/* SYNC */}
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
            value={wifiOnly ? "On" : "4hr on cellular"}
            accessory={
              <Switch
                label="WiFi only"
                value={wifiOnly}
                onValueChange={setWifiOnly}
              />
            }
          />
        </SettingsGroup>

        {/* STORAGE */}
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

        {/* ABOUT */}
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

        {/* LOGOUT */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Log out"
          onPress={handleLogout}
          className="h-[48px] items-center justify-center rounded-full border border-light-dangerLine dark:border-dark-dangerLine"
        >
          <Text className="font-bricolage-bold text-[16px] text-light-danger dark:text-dark-danger">
            Log out
          </Text>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}
