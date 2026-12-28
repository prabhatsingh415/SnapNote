import { supabase } from "../utils/supabase";

const BUCKET = "note-images";

// IMPORTANT: these keys must match what useNotes puts in the sync queue payload.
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

// Uploads the photo to Storage and returns its path inside the bucket.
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
  console.log("Created at Backend 😭😭😭😭😭😭😭😭😭😭😭😭😭");
  const userId = await getUserId();

  const imagePath = isLocalFile(payload.imageUri)
    ? await uploadPhoto(userId, payload.id, payload.imageUri)
    : null;

  // upsert, so a retry after a half-finished sync never creates a duplicate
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
  console.log("Updated At Backend 🎉🎉🎉🎉🎉🎉🎉🎉🎉🎉🎉🎉🎉🎉🎉");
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
  console.log("DEleted At Backend ✖️✖️✖️✖️✖️✖️✖️✖️✖️");
  const userId = await getUserId();

  const { error } = await supabase.from("notes").delete().eq("id", id);
  if (error) throw error;

  // Best effort: a missing photo must not make the delete fail
  await supabase.storage.from(BUCKET).remove([`${userId}/${id}.jpg`]);
};

// Used later to restore notes after a reinstall (photos are not downloaded yet).
export const fetchNotesFromBackend = async () => {
  const { data, error } = await supabase
    .from("notes")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data;
};
