import { useEffect, useState } from "react";
import { Animated, Easing, Pressable, Text, View } from "react-native";
import { Check, Info, X } from "lucide-react-native";
import { useColorScheme } from "nativewind";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import useToastStore from "../../store/toastStore";
import { ToastType } from "../../types/uiProp";

const VISIBLE_MS = 3000;

const ICONS = { success: Check, error: X, info: Info } as const;

const getCircle = (type: ToastType, dark: boolean) => {
  if (type === "success") {
    return { className: "bg-accent", icon: "#0F100D" };
  }
  if (type === "error") {
    return {
      className: "bg-light-danger dark:bg-dark-danger",
      icon: dark ? "#0F100D" : "#FFFFFF",
    };
  }
  return {
    className: "bg-light-fg dark:bg-dark-fg",
    icon: dark ? "#0F100D" : "#F2EEE6",
  };
};

/** Mount once in the root layout. Show messages with toast.success / toast.error / toast.info. */
export default function Toast() {
  const insets = useSafeAreaInsets();
  const { colorScheme } = useColorScheme();

  const toast = useToastStore((state) => state.toast);
  const hide = useToastStore((state) => state.hide);

  const [anim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!toast) return;

    anim.setValue(0);
    Animated.timing(anim, {
      toValue: 1,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();

    const timer = setTimeout(() => {
      Animated.timing(anim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) hide();
      });
    }, VISIBLE_MS);

    return () => clearTimeout(timer);
  }, [toast, anim, hide]);

  if (!toast) return null;

  const Icon = ICONS[toast.type];
  const circle = getCircle(toast.type, colorScheme === "dark");

  const translateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [-24, 0],
  });

  const dismiss = () => hide();

  return (
    <View
      pointerEvents="box-none"
      className="absolute left-4 right-4 z-50"
      style={{ top: insets.top + 12 }}
    >
      <Animated.View style={{ opacity: anim, transform: [{ translateY }] }}>
        <Pressable
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          onPress={dismiss}
          className="flex-row items-center gap-3 rounded-[22px] border border-light-line bg-light-sheet px-4 py-3 dark:border-dark-line dark:bg-dark-sheet"
          style={{
            shadowColor: "#000000",
            shadowOpacity: 0.18,
            shadowRadius: 12,
            shadowOffset: { width: 0, height: 4 },
            elevation: 6,
          }}
        >
          <View
            className={`h-8 w-8 items-center justify-center rounded-full ${circle.className}`}
          >
            <Icon size={18} strokeWidth={2.4} color={circle.icon} />
          </View>

          <Text className="flex-1 font-bricolage-medium text-[15px] leading-[21px] text-light-fg dark:text-dark-fg">
            {toast.message}
          </Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}
