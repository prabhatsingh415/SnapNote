import { Linking, Text, View } from "react-native";
import { Camera, Image as ImageIcon } from "lucide-react-native";

import PrimaryButton from "./PrimaryButton";
import SecondaryButton from "./SecondaryButton";
import { toast } from "../../store/toastStore";

type PermissionType = "camera" | "gallery" | "save-photo";

const CONFIG = {
  camera: {
    icon: Camera,
    title: "Camera access is needed",
    reason: "SnapNote uses your camera to take photos for your notes.",
    allowLabel: "Allow camera",
    blockedHint:
      "Camera access is turned off. You can turn it on in your phone's settings.",
  },
  gallery: {
    icon: ImageIcon,
    title: "Photo access is needed",
    reason:
      "SnapNote needs access to your photos so you can add one to a note.",
    allowLabel: "Allow photos",
    blockedHint:
      "Photo access is turned off. You can turn it on in your phone's settings.",
  },
  "save-photo": {
    icon: ImageIcon,
    title: "Photo access is needed",
    reason: "SnapNote needs access to save photos to your device.",
    allowLabel: "Allow photos",
    blockedHint:
      "Photo access is turned off. You can turn it on in your phone's settings.",
  },
} as const;

type PermissionRequiredProps = {
  type: PermissionType;
  canAskAgain: boolean;
  onAllow: () => void;
  onClose: () => void;
};

export default function PermissionRequired({
  type,
  canAskAgain,
  onAllow,
  onClose,
}: PermissionRequiredProps) {
  const { icon: Icon, title, reason, allowLabel, blockedHint } = CONFIG[type];

  const openSettings = async () => {
    try {
      await Linking.openSettings();
    } catch {
      toast.error("Couldn't open settings. Please open them manually.");
    }
  };

  return (
    <View className="flex-1 items-center justify-center bg-light-bg px-6 dark:bg-dark-bg">
      <View className="h-20 w-20 items-center justify-center rounded-full bg-accent">
        <Icon size={36} strokeWidth={1.9} color="#0F100D" />
      </View>

      <Text
        accessibilityRole="header"
        className="mt-6 text-center font-bricolage-bold text-[28px] leading-[32px] tracking-[-0.03em] text-light-fg dark:text-dark-fg"
      >
        {title}
      </Text>

      <Text className="mt-3 text-center font-bricolage-medium text-[16px] leading-6 text-light-body dark:text-dark-body">
        {reason}
      </Text>

      {!canAskAgain ? (
        <Text className="mt-3 text-center font-mono text-[12px] leading-5 text-light-muted dark:text-dark-muted">
          {blockedHint}
        </Text>
      ) : null}

      <PrimaryButton
        label={canAskAgain ? allowLabel : "Open settings"}
        onPress={canAskAgain ? onAllow : openSettings}
        className="mt-8 h-[56px] w-full"
      />

      <SecondaryButton
        label="Not now"
        onPress={onClose}
        className="mt-3 h-[56px] w-full"
      />
    </View>
  );
}
