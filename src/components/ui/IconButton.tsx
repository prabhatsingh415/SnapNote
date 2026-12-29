import { Pressable } from "react-native";
import { IconButtonProps } from "../../types/uiProp";

export default function IconButton({
  children,
  onPress,
  label,
  overlay = false,
  className = "",
  style,
}: IconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className={`h-[44px] w-[44px] items-center justify-center rounded-full ${
        overlay ? "" : "bg-light-card dark:bg-dark-card"
      } ${className}`}
      style={
        overlay ? [{ backgroundColor: "rgba(15,16,13,.55)" }, style] : style
      }
    >
      {children}
    </Pressable>
  );
}
