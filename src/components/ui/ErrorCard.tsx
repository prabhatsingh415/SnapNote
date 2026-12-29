import { Modal, Pressable, Text, View } from "react-native";
import { Href, useRouter } from "expo-router";
import { X } from "lucide-react-native";
import { useColorScheme } from "nativewind";

import PrimaryButton from "./PrimaryButton";

type ErrorCardProps = {
  visible: boolean;
  /** A user-friendly message (see toFriendlyMessage in src/utils/friendlyError.ts). */
  message: string;
  title?: string;
  /** Where to send the user away from the error. Without it, the card just closes. */
  redirectTo?: Href;
  actionLabel?: string;
  onClose: () => void;
};

export default function ErrorCard({
  visible,
  message,
  title = "Something went wrong",
  redirectTo,
  actionLabel,
  onClose,
}: ErrorCardProps) {
  const router = useRouter();
  const { colorScheme } = useColorScheme();

  // Every way of closing the card (button, backdrop, Android back) does the same thing,
  // so a user who must leave this screen can never stay on it.
  const handleClose = () => {
    onClose();
    if (redirectTo) router.replace(redirectTo);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      <View className="flex-1 items-center justify-center bg-[rgba(8,9,7,0.55)] px-6">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss"
          onPress={handleClose}
          className="absolute inset-0"
        />

        <View
          accessibilityViewIsModal
          className="w-full max-w-[340px] items-center rounded-[28px] bg-light-sheet p-6 dark:bg-dark-sheet"
        >
          <View className="h-14 w-14 items-center justify-center rounded-full bg-light-danger dark:bg-dark-danger">
            <X
              size={28}
              strokeWidth={2.4}
              color={colorScheme === "dark" ? "#0F100D" : "#FFFFFF"}
            />
          </View>

          <Text
            accessibilityRole="header"
            className="mt-4 text-center font-bricolage-bold text-[22px] leading-[26px] tracking-[-0.02em] text-light-fg dark:text-dark-fg"
          >
            {title}
          </Text>

          <Text className="mt-2 text-center font-bricolage-medium text-[16px] leading-6 text-light-body dark:text-dark-body">
            {message}
          </Text>

          <PrimaryButton
            label={actionLabel ?? (redirectTo ? "Continue" : "OK")}
            onPress={handleClose}
            className="mt-6 h-[56px] w-full"
          />
        </View>
      </View>
    </Modal>
  );
}
