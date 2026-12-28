import * as MediaLibrary from "expo-media-library/legacy";

const ALBUM_NAME = "SnapNote";

export const saveToGallery = async (uri: string): Promise<boolean> => {
  const permission = await MediaLibrary.requestPermissionsAsync(false, [
    "photo",
  ]);

  if (!permission.granted) {
    console.log("Gallery permission denied");
    return false;
  }

  try {
    const album = await MediaLibrary.getAlbumAsync(ALBUM_NAME);
    console.log("Trying to save in the gallary ");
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

    console.log("Photo saved to SnapNote album");
    return true;
  } catch (error) {
    console.log("Gallery save error:", error);
    return false;
  }
};
