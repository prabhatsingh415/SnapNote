import { Directory, File, Paths } from "expo-file-system";

export const saveImagePermanently = async (uri: string) => {
  try {
    const sourceFile = new File(uri);

    if (!sourceFile.exists) {
      throw new Error("Selected image source does not exist");
    }

    const directory = new Directory(Paths.document, "photos");

    if (!directory.exists) {
      directory.create({
        intermediates: true,
        idempotent: true,
      });
    }

    const file = new File(directory, `${Date.now()}.jpg`);

    await sourceFile.copy(file);

    if (!file.exists) {
      throw new Error("Permanent image copy failed");
    }

    return file.uri;
  } catch (error) {
    throw error;
  }
};
