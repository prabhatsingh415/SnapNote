import { Operation } from "../types/migration";

export interface NoteParam {
  noteId: string;
  operation: Operation;
  payload: string | null;
}

export interface QueueItem {
  id: string;
  noteId: string;
  operation: Operation;
  payload: string | null;
  createdAt: number;
  retryCount: number;
}
