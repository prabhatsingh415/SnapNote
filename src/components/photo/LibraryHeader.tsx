import { Image, Text, View } from "react-native";
import { Chip } from "../ui";
import { LibraryHeaderProps } from "../../types/uiProp";

export default function LibraryHeader({
  theme,
  count,
  filter,
  onFilterChange,
}: LibraryHeaderProps) {
  return (
    <>
      <View className="px-5">
        <View className="h-[44px] flex-row items-center justify-between">
          <Image
            source={
              theme === "dark"
                ? require("../../../assets/logo-dark-mode.png")
                : require("../../../assets/logo-light-mode.png")
            }
            resizeMode="contain"
            className="h-[40px] w-[150px]"
          />

          <View className="h-[44px] w-[44px] items-center justify-center rounded-full bg-light-fg dark:bg-dark-fg">
            <Text className="font-bricolage-bold text-[16px] text-light-bg dark:text-dark-bg">
              ME
            </Text>
          </View>
        </View>

        <Text className="mt-4 font-bricolage-bold text-[46px] leading-[46px] tracking-[-0.035em] text-light-fg dark:text-dark-fg">
          Library
        </Text>

        <Text className="mt-3 font-mono text-[12px] text-light-muted dark:text-dark-muted">
          {count} notes · {count} photos
        </Text>
      </View>

      <View className="mt-4 flex-row gap-2 px-5 pb-4">
        {["All", "Pinned", "Recent"].map((label) => (
          <Chip
            key={label}
            label={label}
            selected={filter === label}
            onPress={() => onFilterChange(label)}
          />
        ))}
      </View>
    </>
  );
}
