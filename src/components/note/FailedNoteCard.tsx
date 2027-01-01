import { Image, Text, View } from "react-native";
import { CloudOff } from "lucide-react-native";
import { useColorScheme } from "nativewind";

import SecondaryButton from "../ui/SecondaryButton";
import { Note } from "../../types/note";

type FailedNoteCardProps = {
  note: Note;
  busy: boolean;
  onExport: () => void;
};

export default function FailedNoteCard({
  note,
  busy,
  onExport,
}: FailedNoteCardProps) {
  const { colorScheme } = useColorScheme();
  const mutedColor = colorScheme === "dark" ? "#A9AEA1" : "#5F5A50";

  return (
    <View className="rounded-[22px] bg-light-card p-4 dark:bg-dark-card">
      <View className="flex-row items-center">
        {note.imageUri ? (
          <Image
            source={{ uri: note.imageUri }}
            resizeMode="cover"
            className="h-[72px] w-[72px] rounded-[14px]"
          />
        ) : (
          <View className="h-[72px] w-[72px] items-center justify-center rounded-[14px] bg-light-bg dark:bg-dark-bg">
            <CloudOff size={22} strokeWidth={1.9} color={mutedColor} />
          </View>
        )}

        <View className="ml-4 flex-1">
          <Text
            numberOfLines={1}
            className="font-bricolage-bold text-[17px] text-light-fg dark:text-dark-fg"
          >
            {note.title || "Untitled note"}
          </Text>

          <Text
            numberOfLines={2}
            className="mt-1 font-bricolage-medium text-[14px] leading-5 text-light-muted dark:text-dark-muted"
          >
            {note.description || "No description"}
          </Text>

          <Text className="mt-2 font-mono text-[11px] text-light-danger dark:text-dark-danger">
            NOT BACKED UP
          </Text>
        </View>
      </View>

      <SecondaryButton
        label={busy ? "Opening..." : "Export complete note"}
        onPress={onExport}
        className="mt-4 h-[48px] w-full"
      />
    </View>
  );
}
