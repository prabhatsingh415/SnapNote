import { SyncStatus } from "./migration";

export interface Note {
  id: string;
  title: string;
  imageUri?: string;
  description?: string;
  pinned: boolean;
  status: SyncStatus;
  createdAt: number;
  updatedAt: number;
}

export type NotePayload = {
  id: string;
  title?: string;
  description?: string | null;
  imageUri?: string | null;
  createdAt?: number;
  updatedAt?: number;
};

export type NoteDetailProps = {
  note: Note;
  onBack: () => void;
  onEdit: () => void;
};

export type StoredNote = Omit<Note, "pinned"> & { pinned: number };
