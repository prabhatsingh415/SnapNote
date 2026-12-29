import { useEffect, useRef, useState } from "react";
import { AppState, Linking, StyleSheet, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { X } from "lucide-react-native";

import ShutterButton from "../src/components/camera/ShutterButton";
import IconButton from "../src/components/ui/IconButton";
import { saveImagePermanently } from "../src/utils/saveImagePermanently";
import ImageCompressor from "../src/components/camera/ImageCompressor";
import useSettingsStore from "../src/store/settingsStore";
import ErrorCard from "../src/components/ui/ErrorCard";
import Loader from "../src/components/ui/Loader";
import PermissionRequired from "../src/components/ui/PermissionRequired";

const qualityMap = {
  low: { quality: 0.5 },
  medium: { quality: 0.7 },
  high: { quality: 0.9 },
};

export default function CameraScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [permission, requestPermission, getPermission] = useCameraPermissions();

  const cameraRef = useRef<CameraView>(null);
  const { photoQuality } = useSettingsStore();

  const [cameraReady, setCameraReady] = useState<boolean>(false);
  const [busy, setBusy] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const subscription = AppState.addEventListener(
      "change",
      async (nextAppState) => {
        if (nextAppState === "active") {
          await getPermission();
        }
      }
    );

    return () => subscription.remove();
  }, [getPermission]);

  const close = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(tabs)");
    }
  };

  const capture = async () => {
    if (busy || !cameraReady || !cameraRef.current) return;
    setBusy(true);

    try {
      const { quality } = qualityMap[photoQuality];

      const photo = await cameraRef.current.takePictureAsync({
        quality,
      });

      // Compress based on settings
      const processed = await ImageCompressor(photo.uri);
      const imageUri = await saveImagePermanently(processed);

      router.replace({
        pathname: "/create/new-note",
        params: { imageUri: encodeURIComponent(imageUri) },
      });
    } catch (error) {
      console.log(error);
      setError("Failed to capture the photo. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (!permission) {
    return <Loader message="Loading permissions." overlay />;
  }

  if (!permission.granted) {
    return (
      <PermissionRequired
        type="camera"
        canAskAgain={permission.canAskAgain}
        onAllow={requestPermission}
        onClose={close}
      />
    );
  }

  return (
    <View className="flex-1 bg-dark-bg">
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing="back"
        onCameraReady={() => setCameraReady(true)}
      />
      <IconButton
        overlay
        label="Close camera"
        onPress={close}
        className="absolute left-3"
        style={{ top: insets.top + 12 }}
      >
        <X size={24} strokeWidth={2} color="#ffffff" />
      </IconButton>
      <View
        className="absolute bottom-0 left-0 right-0 flex-row items-center justify-between"
        style={{ paddingBottom: insets.bottom + 34 }}
      >
        <View className="h-12 w-12" />
        <ShutterButton onPress={capture} disabled={busy || !cameraReady} />
        <View className="h-12 w-12" />
      </View>

      <ErrorCard
        visible={!!error}
        message={error ?? ""}
        redirectTo="/(tabs)"
        onClose={() => setError(null)}
      />
    </View>
  );
}
