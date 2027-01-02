import { ArrowLeft } from "lucide-react-native";
import { useRouter } from "expo-router";
import { Linking, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LegalScreenProps } from "../../types/uiProp";
export function Section({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View className={`mb-7`}>
      <View className={`mb-2 flex-row items-center`}>
        <Text
          className={`mr-3 font-bricolage-bold text-[12px] text-light-fg dark:text-dark-fg`}
        >
          {number}
        </Text>

        <Text
          className={`flex-1 font-bricolage-bold text-[16px] leading-[22px] text-light-fg dark:text-dark-fg`}
        >
          {title}
        </Text>
      </View>

      <Text
        className={`font-bricolage-medium text-[13px] leading-[21px] text-light-muted dark:text-dark-muted`}
      >
        {children}
      </Text>
    </View>
  );
}

export default function LegalScreen({
  title,
  heading,
  intro,
  footerNote,
  children,
}: LegalScreenProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View
      className={`flex-1 bg-light-bg dark:bg-dark-bg`}
      style={{ paddingTop: insets.top }}
    >
      <View
        className={`flex-row items-center border-b border-light-line px-[18px] py-4 dark:border-dark-line`}
      >
        <Pressable
          onPress={() => router.back()}
          className={`h-10 w-10 items-center justify-center rounded-full bg-light-card dark:bg-dark-card`}
          hitSlop={8}
        >
          <ArrowLeft
            size={20}
            strokeWidth={2.2}
            className={`text-light-fg dark:text-dark-fg`}
          />
        </Pressable>

        <Text
          className={`ml-3 font-bricolage-bold text-[17px] text-light-fg dark:text-dark-fg`}
        >
          {title}
        </Text>
      </View>

      <ScrollView
        className={`flex-1`}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 28,
          paddingBottom: insets.bottom + 32,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Text
          className={`font-bricolage-bold text-[28px] leading-[34px] text-light-fg dark:text-dark-fg`}
        >
          {heading}
        </Text>

        <Text
          className={`mt-3 font-bricolage-medium text-[13px] leading-[20px] text-light-muted dark:text-dark-muted`}
        >
          {intro}
        </Text>

        <View
          className={`mt-5 rounded-2xl border border-light-line bg-light-card px-4 py-3 dark:border-dark-line dark:bg-dark-card`}
        >
          <Text
            className={`font-mono text-[11px] text-light-muted dark:text-dark-muted`}
          >
            Last updated
          </Text>

          <Text
            className={`mt-1 font-bricolage-bold text-[13px] text-light-fg dark:text-dark-fg`}
          >
            January 2027
          </Text>
        </View>

        <View className={`mt-8`}>{children}</View>

        <Text
          className={`mt-2 text-center font-mono text-[11px] leading-[17px] text-light-muted dark:text-dark-muted`}
        >
          {footerNote}
        </Text>

        <Pressable
          onPress={() =>
            Linking.openURL("https://prabhatsingh-two.vercel.app/")
          }
          accessibilityRole="link"
          accessibilityLabel="Visit Prabhat Singh's portfolio"
          className="mt-4 items-center"
        >
          <Text className="font-bricolage-medium text-[11px] text-light-muted dark:text-dark-muted">
            Designed & developed by
          </Text>

          <Text className="mt-1 font-bricolage-bold text-[13px] text-light-fg underline dark:text-dark-fg">
            Prabhat Singh ↗
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
