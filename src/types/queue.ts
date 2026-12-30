import { Operation } from "../types/migration";

export interface QueueItem {
  id: string;
  userId: string;
  noteId: string;
  operation: Operation;
  payload: string | null;
  createdAt: number;
  retryCount: number;
}

export interface NoteParam {
  noteId: string;
  userId: string;
  operation: Operation;
  payload: string | null;
}
