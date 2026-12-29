import { useEffect, useState } from "react";
import { AccessibilityInfo, Animated, Easing, Text, View } from "react-native";
import { useColorScheme } from "nativewind";

import SnapNoteMark from "./SnapNoteMark";

const PANEL = { light: "#FBF8F2", dark: "#181A15" } as const;
const HALF_CYCLE_MS = 700;

type LoaderProps = {
  message?: string;
  overlay?: boolean;
  className?: string;
};

export default function Loader({
  message,
  overlay = false,
  className,
}: LoaderProps) {
  const { colorScheme } = useColorScheme();

  const [progress] = useState(() => new Animated.Value(0));
  const [reduceMotion, setReduceMotion] = useState<boolean>(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
  }, []);

  useEffect(() => {
    if (reduceMotion) return;

    const half = (toValue: number) =>
      Animated.timing(progress, {
        toValue,
        duration: HALF_CYCLE_MS,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      });
    const loop = Animated.loop(Animated.sequence([half(1), half(0)]));
    loop.start();
    return () => loop.stop();
  }, [reduceMotion, progress]);

  const scheme = colorScheme === "dark" ? "dark" : "light";

  const scale = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.9, 1],
  });
  const opacity = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.55, 1],
  });

  const panel = (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={message ?? "Loading"}
      className={`items-center rounded-[28px] bg-light-sheet px-8 py-7 dark:bg-dark-sheet ${className ?? ""}`}
    >
      <Animated.View
        style={{
          opacity: reduceMotion ? 1 : opacity,
          transform: [{ scale: reduceMotion ? 1 : scale }],
        }}
      >
        <SnapNoteMark size={56} cutout={PANEL[scheme]} />
      </Animated.View>

      {message ? (
        <Text className="mt-4 font-bricolage-medium text-[15px] text-light-muted dark:text-dark-muted">
          {message}
        </Text>
      ) : null}
    </View>
  );

  if (!overlay) return panel;

  return (
    <View className="absolute inset-0 z-50 items-center justify-center bg-[rgba(8,9,7,0.55)]">
      {panel}
    </View>
  );
}
