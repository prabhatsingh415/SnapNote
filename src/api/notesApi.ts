import { supabase } from "../utils";
import { BackendNote, NotePayload } from "../types/note";
import { fetch as expoFetch } from "expo/fetch";

const BUCKET = "note-images";
const RESTORE_BATCH_SIZE = 100;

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
      pinned: payload.pinned ?? false,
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

export const togglePinOnBackend = async (
  userId: string,
  id: string,
  pinned: boolean
) => {
  await verifyUser(userId);

  const { data, error } = await supabase
    .from("notes")
    .update({ pinned })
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

  const { error: storageError } = await supabase.storage
    .from(BUCKET)
    .remove([`${userId}/${id}.jpg`]);

  if (storageError) throw storageError;
};

export const fetchNotesFromBackend = async (
  userId: string
): Promise<BackendNote[]> => {
  await verifyUser(userId);

  const allNotes: BackendNote[] = [];

  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from("notes")
      .select(
        `
          id,
          user_id,
          title,
          description,
          image_path,
          created_at,
          updated_at,
          pinned
        `
      )
      .eq("user_id", userId)
      .order("created_at", {
        ascending: false,
      })
      .order("id", {
        ascending: false,
      })
      .range(offset, offset + RESTORE_BATCH_SIZE - 1);

    if (error) throw error;

    if (!data || data.length === 0) {
      break;
    }

    allNotes.push(...data);

    if (data.length < RESTORE_BATCH_SIZE) {
      break;
    }

    offset += RESTORE_BATCH_SIZE;
  }

  await verifyUser(userId);

  return allNotes;
};

export const downloadNotePhoto = async (
  userId: string,
  noteId: string,
  imagePath: string
): Promise<Uint8Array> => {
  await verifyUser(userId);

  const expectedPath = `${userId}/${noteId}.jpg`;

  if (imagePath !== expectedPath) {
    throw new Error("Invalid image ownership or path");
  }

  const { data, error } = await supabase.auth.getSession();

  if (error) throw error;

  const accessToken = data.session?.access_token;

  if (!accessToken) {
    throw new Error("Not authenticated");
  }

  const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
  const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

  const encodedPath = imagePath.split("/").map(encodeURIComponent).join("/");

  const response = await expoFetch(
    `${supabaseUrl}/storage/v1/object/${BUCKET}/${encodedPath}`,
    {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Photo download failed: ${response.status}`);
  }

  const bytes = await response.bytes();

  if (bytes.length === 0) {
    throw new Error("Downloaded image is empty");
  }

  await verifyUser(userId);

  return bytes;
};

export const getBackendNotesCount = async (userId: string) => {
  await verifyUser(userId);

  const { count, error } = await supabase
    .from("notes")
    .select("id", {
      count: "exact",
      head: true,
    })
    .eq("user_id", userId);

  if (error) throw error;

  await verifyUser(userId);
  return count ?? 0;
};

export const fetchBackendNoteIds = async (
  userId: string
): Promise<string[]> => {
  await verifyUser(userId);

  const ids: string[] = [];
  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from("notes")
      .select("id")
      .eq("user_id", userId)
      .order("id", { ascending: true })
      .range(offset, offset + RESTORE_BATCH_SIZE - 1);

    if (error) throw error;

    ids.push(...data.map((note) => note.id));

    if (data.length < RESTORE_BATCH_SIZE) {
      break;
    }

    offset += RESTORE_BATCH_SIZE;
  }

  await verifyUser(userId);

  return ids;
};
