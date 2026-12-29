import { View } from "react-native";
import "../global.css";
import { Stack } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { useColorScheme } from "nativewind";
import * as SplashScreen from "expo-splash-screen";
import {
  BricolageGrotesque_500Medium,
  BricolageGrotesque_700Bold,
  useFonts as useBricolageGrotesqueFonts,
} from "@expo-google-fonts/bricolage-grotesque";
import {
  DMMono_400Regular,
  useFonts as useDMMonoFonts,
} from "@expo-google-fonts/dm-mono";

import { SQLiteProvider } from "expo-sqlite";
import AnimatedSplash from "../src/components/AnimatedSplash";
import useThemeStore from "../src/store/themeStore";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { migrateDB } from "../src/db/migration";
import SyncManager from "../src/sync/SyncManager";
import { supabase } from "../src/utils/supabase";
import useAuthStore from "../src/store/AuthStore";
import ProtectedRoute from "../src/components/auth/ProtectedRoute";
import ErrorCard from "../src/components/ui/ErrorCard";
import Toast from "../src/components/ui/Toast";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [bricolageLoaded] = useBricolageGrotesqueFonts({
    BricolageGrotesque_500Medium,
    BricolageGrotesque_700Bold,
  });
  const [dmMonoLoaded] = useDMMonoFonts({ DMMono_400Regular });
  const { setColorScheme } = useColorScheme();

  const theme = useThemeStore((state) => state.theme);
  const isLoading = useAuthStore((state) => state.isLoading);
  const setSession = useAuthStore((state) => state.setSession);
  const setLoading = useAuthStore((state) => state.setLoading);

  const fontsLoaded = bricolageLoaded && dmMonoLoaded;

  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const onLayout = useCallback(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  useEffect(() => {
    setColorScheme(theme);
  }, [theme, setColorScheme]);

  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      try {
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();

        if (error) throw error;

        if (mounted) {
          setSession(session);
        }
      } catch {
        setError("Failed to initialize authentication. Please try again.");
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    initializeAuth();

    // Listen for login, logout and token refresh events
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        setSession(session);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [setSession, setLoading]);

  useEffect(() => {
    if (fontsLoaded && !isLoading) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, isLoading]);

  if (!fontsLoaded || isLoading) {
    return null;
  }

  return (
    <SQLiteProvider databaseName="SnapNoteDB" onInit={migrateDB}>
      <SafeAreaProvider>
        <SyncManager />
        <View style={{ flex: 1 }} onLayout={onLayout}>
          <ProtectedRoute>
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="(auth)/login" />
              <Stack.Screen name="(tabs)/index" />
              <Stack.Screen name="camera" />
              <Stack.Screen name="create/new-note" />
              <Stack.Screen
                name="add"
                options={{
                  presentation: "transparentModal",
                  animation: "fade",
                  headerShown: false,
                  contentStyle: { backgroundColor: "transparent" },
                }}
              />
              <Stack.Screen name="note/[id]" />
            </Stack>
          </ProtectedRoute>
          {showSplash && (
            <AnimatedSplash onFinish={() => setShowSplash(false)} />
          )}
          {
            <ErrorCard
              visible={!!error}
              message={error ?? ""}
              redirectTo="/(tabs)"
              onClose={() => setError(null)}
            />
          }
        </View>
        <Toast />
      </SafeAreaProvider>
    </SQLiteProvider>
  );
}
