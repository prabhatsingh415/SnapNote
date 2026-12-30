import { supabase } from "../utils";
import { NotePayload } from "../types/note";

const BUCKET = "note-images";

const getUserId = async () => {
  const { data, error } = await supabase.auth.getSession();

  if (error) throw error;

  const userId = data.session?.user.id;

  if (!userId) throw new Error("Not signed in");

  return userId;
};

const verifyUser = async (userId: string) => {
  const currentUserId = await getUserId();

  if (currentUserId !== userId) {
    throw new Error("User mismatch");
  }

  return currentUserId;
};

const isLocalFile = (uri?: string | null): uri is string =>
  !!uri && uri.startsWith("file://");

const uploadPhoto = async (userId: string, noteId: string, uri: string) => {
  const path = `${userId}/${noteId}.jpg`;

  const response = await fetch(uri);
  const bytes = await response.arrayBuffer();

  const { error } = await supabase.storage.from(BUCKET).upload(path, bytes, {
    contentType: "image/jpeg",
    upsert: true,
  });

  if (error) throw error;

  return path;
};

export const createNoteOnBackend = async (
  userId: string,
  payload: NotePayload
) => {
  await verifyUser(userId);

  if (payload.userId !== userId) {
    throw new Error("User mismatch");
  }

  if (!payload.title?.trim()) {
    throw new Error("Title is required");
  }

  if (!payload.imageUri?.trim()) {
    throw new Error("Image is required");
  }

  if (!isLocalFile(payload.imageUri)) {
    throw new Error("Local image required for upload");
  }

  const imagePath = await uploadPhoto(userId, payload.id, payload.imageUri);

  const { error } = await supabase.from("notes").upsert(
    {
      id: payload.id,
      user_id: userId,
      title: payload.title,
      description: payload.description ?? null,
      image_path: imagePath,
      created_at: new Date(payload.createdAt).toISOString(),
      updated_at: new Date(payload.updatedAt).toISOString(),
    },
    { onConflict: "id" }
  );

  if (error) throw error;
};

export const updateNoteOnBackend = async (
  userId: string,
  id: string,
  payload: Partial<NotePayload>
) => {
  await verifyUser(userId);

  const changes: Record<string, unknown> = {
    updated_at: payload.updatedAt
      ? new Date(payload.updatedAt).toISOString()
      : undefined,
  };

  if (payload.title !== undefined) {
    changes.title = payload.title;
  }

  if (payload.description !== undefined) {
    changes.description = payload.description;
  }

  if (payload.imageUri !== undefined) {
    if (!isLocalFile(payload.imageUri)) {
      throw new Error("Invalid image URI");
    }

    changes.image_path = await uploadPhoto(userId, id, payload.imageUri);
  }

  if (Object.keys(changes).length === 0) {
    return;
  }

  const { data, error } = await supabase
    .from("notes")
    .update(changes)
    .eq("id", id)
    .eq("user_id", userId)
    .select("id")
    .single();

  if (error) throw error;

  if (!data) throw new Error("Note not found");
};

export const deleteNoteOnBackend = async (userId: string, id: string) => {
  await verifyUser(userId);

  const { data, error } = await supabase
    .from("notes")
    .delete()
    .eq("id", id)
    .eq("user_id", userId)
    .select("id");

  if (error) throw error;

  if (!data?.length) return;

  const { error: storageError } = await supabase.storage
    .from(BUCKET)
    .remove([`${userId}/${id}.jpg`]);

  if (storageError) throw storageError;
};

export const fetchNotesFromBackend = async (userId: string) => {
  await verifyUser(userId);

  const { data, error } = await supabase
    .from("notes")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data;
};
