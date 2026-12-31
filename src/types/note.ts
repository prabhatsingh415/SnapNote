import { SyncStatus } from "./migration";

export interface Note {
  id: string;
  userId: string;
  title: string;
  imageUri: string;
  description: string | null;
  pinned: boolean;
  status: SyncStatus;
  createdAt: number;
  updatedAt: number;
}

export type NotePayload = {
  id: string;
  userId: string;
  title: string;
  description?: string | null;
  imageUri: string;
  createdAt: number;
  updatedAt: number;
  pinned?: boolean;
};

export type NoteDetailProps = {
  note: Note;
  onBack: () => void;
  onEdit: () => void;
};

export type StoredNote = Omit<Note, "pinned"> & { pinned: number };

export type BackendNote = {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  image_path: string;
  created_at: string;
  updated_at: string;
  pinned: boolean;
};

export type RestoreResult = {
  total: number;
  restored: number;
  skipped: number;
  failed: number;
  failedIds: string[];
};
