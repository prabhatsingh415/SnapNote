import React from "react";
import { View } from "react-native";
import { Redirect, useSegments } from "expo-router";

import useAuthStore from "../../store/AuthStore";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const session = useAuthStore((state) => state.session);
  const segments = useSegments();

  const firstSegment = segments[0] as string | undefined;
  const inAuthGroup = firstSegment === "(auth)";
  const isPublic = inAuthGroup || firstSegment === "legal";

  return (
    <View style={{ flex: 1 }}>
      {children}
      {!session && !isPublic && <Redirect href="/login" />}
      {session && inAuthGroup && <Redirect href="/(tabs)" />}
    </View>
  );
};

export default ProtectedRoute;
