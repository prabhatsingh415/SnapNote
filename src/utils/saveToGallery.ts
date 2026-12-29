import * as MediaLibrary from "expo-media-library/legacy";

const ALBUM_NAME = "SnapNote";

type SaveResult =
  | { status: "success" }
  | { status: "permission-denied"; canAskAgain: boolean }
  | { status: "error" };

export const saveToGallery = async (uri: string): Promise<SaveResult> => {
  const permission = await MediaLibrary.requestPermissionsAsync(false, [
    "photo",
  ]);

  if (!permission.granted) {
    return {
      status: "permission-denied",
      canAskAgain: permission.canAskAgain,
    };
  }

  try {
    const album = await MediaLibrary.getAlbumAsync(ALBUM_NAME);
    if (album) {
      await MediaLibrary.createAssetAsync(uri, album);
    } else {
      await MediaLibrary.createAlbumAsync(
        ALBUM_NAME,
        undefined,
        undefined,
        uri
      );
    }

    return { status: "success" };
  } catch {
    return { status: "error" };
  }
};
