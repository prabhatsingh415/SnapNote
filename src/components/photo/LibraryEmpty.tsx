import { Text, View } from "react-native";
import { Loader, EmptyIllustration } from "../ui";
import { LibraryEmptyProps } from "../../types/uiProp";

export default function LibraryEmpty({
  loading,
  filter,
  theme,
}: LibraryEmptyProps) {
  if (loading) {
    return <Loader message="Loading notes..." overlay className="mt-[300px]" />;
  }

  if (filter === "Pinned" || filter === "Recent") {
    return (
      <View className="mt-12 flex-1 items-center justify-center px-5">
        <Text className="text-center font-bricolage-medium text-[16px] text-light-muted dark:text-dark-muted">
          {filter === "Pinned" ? "No pinned notes yet" : "No recent notes"}
        </Text>
      </View>
    );
  }

  return (
    <View className="mt-12 items-center px-5">
      <EmptyIllustration
        size={140}
        scheme={theme === "dark" ? "dark" : "light"}
      />

      <Text className="mt-6 text-center font-bricolage-bold text-[32px] leading-[36px] tracking-[-0.035em] text-light-fg dark:text-dark-fg">
        Your library is empty
      </Text>

      <Text className="mt-3 text-center font-bricolage-medium text-[16px] leading-6 text-light-muted dark:text-dark-muted">
        Add a photo and a line about it. It will show up here.
      </Text>
    </View>
  );
}
