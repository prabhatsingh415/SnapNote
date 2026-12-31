import { useMemo } from "react";
import { View } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { useRouter } from "expo-router";
import { Note } from "../../types/note";
import PhotoTile from "./PhotoTile";
import { PhotoGridProps } from "../../types/uiProp";

export default function PhotoGrid({
  notes,
  header,
  empty,
  bottomPadding,
}: PhotoGridProps) {
  const router = useRouter();

  const numbers = useMemo(() => {
    const creationOrder = [...notes].sort((a, b) => a.createdAt - b.createdAt);

    return new Map(creationOrder.map((note, index) => [note.id, index + 1]));
  }, [notes]);

  const tileHeight = (note: Note, index: number) =>
    [250, 160, 220, 190, 140][(index + note.title.length) % 5];

  return (
    <View className="flex-1">
      <FlashList
        data={notes}
        masonry
        numColumns={2}
        optimizeItemArrangement={false}
        showsVerticalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          paddingHorizontal: 15,
          paddingBottom: bottomPadding,
        }}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        renderItem={({ item, index }) => (
          <View
            style={{
              paddingHorizontal: 5,
              paddingBottom: 10,
            }}
          >
            <PhotoTile
              note={item}
              height={tileHeight(item, index)}
              displayNumber={numbers.get(item.id) ?? 1}
              onPress={() => router.push(`/note/${item.id}`)}
            />
          </View>
        )}
      />
    </View>
  );
}
