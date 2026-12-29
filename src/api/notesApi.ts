import { supabase } from "../utils/supabase";

const BUCKET = "note-images";

export type NotePayload = {
  id: string;
  title?: string;
  description?: string | null;
  imageUri?: string | null;
  createdAt?: number;
  updatedAt?: number;
};

const getUserId = async () => {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;

  const userId = data.session?.user.id;
  if (!userId) throw new Error("Not signed in");

  return userId;
};

const isLocalFile = (uri?: string | null): uri is string =>
  !!uri && uri.startsWith("file://");

const uploadPhoto = async (userId: string, noteId: string, uri: string) => {
  const path = `${userId}/${noteId}.jpg`;
  const response = await fetch(uri);
  const bytes = await response.arrayBuffer();

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, bytes, { contentType: "image/jpeg", upsert: true });

  if (error) throw error;

  return path;
};

export const createNoteOnBackend = async (payload: NotePayload) => {
  const userId = await getUserId();

  const imagePath = isLocalFile(payload.imageUri)
    ? await uploadPhoto(userId, payload.id, payload.imageUri)
    : null;

  const { error } = await supabase.from("notes").upsert(
    {
      id: payload.id,
      title: payload.title,
      description: payload.description ?? null,
      image_path: imagePath,
      created_at: payload.createdAt
        ? new Date(payload.createdAt).toISOString()
        : undefined,
      updated_at: payload.updatedAt
        ? new Date(payload.updatedAt).toISOString()
        : undefined,
    },
    { onConflict: "id" }
  );

  if (error) throw error;
};

export const updateNoteOnBackend = async (
  id: string,
  payload: Partial<NotePayload>
) => {
  const userId = await getUserId();

  const changes: Record<string, unknown> = {
    updated_at: payload.updatedAt
      ? new Date(payload.updatedAt).toISOString()
      : undefined,
  };

  if (payload.title !== undefined) changes.title = payload.title;
  if (payload.description !== undefined)
    changes.description = payload.description;

  if (isLocalFile(payload.imageUri)) {
    changes.image_path = await uploadPhoto(userId, id, payload.imageUri);
  } else if (payload.imageUri === null) {
    changes.image_path = null;
  }

  const { error } = await supabase.from("notes").update(changes).eq("id", id);

  if (error) throw error;
};

export const deleteNoteOnBackend = async (id: string) => {
  const userId = await getUserId();

  const { error } = await supabase.from("notes").delete().eq("id", id);
  if (error) throw error;

  await supabase.storage.from(BUCKET).remove([`${userId}/${id}.jpg`]);
};

export const fetchNotesFromBackend = async () => {
  const { data, error } = await supabase
    .from("notes")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data;
};
