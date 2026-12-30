import { Directory, File, Paths } from "expo-file-system";

export const saveRestoredImagePermanently = async (
  noteId: string,
  bytes: Uint8Array
): Promise<string> => {
  if (!noteId.trim()) {
    throw new Error("Note ID is required");
  }

  if (bytes.length === 0) {
    throw new Error("Image data is empty");
  }

  const directory = new Directory(Paths.document, "photos");

  if (!directory.exists) {
    directory.create({
      intermediates: true,
      idempotent: true,
    });
  }

  const file = new File(directory, `${noteId}.jpg`);

  await file.write(bytes);

  if (!file.exists || file.size !== bytes.length) {
    throw new Error("Permanent image save failed");
  }

  return file.uri;
};
