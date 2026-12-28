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

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [bricolageLoaded] = useBricolageGrotesqueFonts({
    BricolageGrotesque_500Medium,
    BricolageGrotesque_700Bold,
  });
  const [dmMonoLoaded] = useDMMonoFonts({ DMMono_400Regular });
  const fontsLoaded = bricolageLoaded && dmMonoLoaded;

  const theme = useThemeStore((state) => state.theme);
  const session = useAuthStore((state) => state.session);
  const isLoading = useAuthStore((state) => state.isLoading);
  const setSession = useAuthStore((state) => state.setSession);
  const setLoading = useAuthStore((state) => state.setLoading);

  const { setColorScheme } = useColorScheme();

  useEffect(() => {
    setColorScheme(theme);
  }, [theme, setColorScheme]);

  const [showSplash, setShowSplash] = useState(true);

  const onLayout = useCallback(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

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
      } catch (error) {
        console.log("Session initialization error:", error);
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
    } = supabase.auth.onAuthStateChange((event, session) => {
      console.log("AUTH EVENT:", event);
      console.log("SESSION:", !!session);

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

  const isLoggedIn = !!session;
  console.log("ROOT LAYOUT:", {
    session: !!session,
    isLoggedIn,
    isLoading,
  });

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
        </View>
      </SafeAreaProvider>
    </SQLiteProvider>
  );
}
