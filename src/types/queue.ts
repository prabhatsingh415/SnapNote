import { Operation } from "../types/migration";

export interface QueueItem {
  id: string;
  noteId: string;
  operation: Operation;
  payload: string | null;
  createdAt: number;
  retryCount: number;
}
