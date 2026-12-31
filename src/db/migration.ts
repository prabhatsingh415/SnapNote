import { SQLiteDatabase } from "expo-sqlite";

const DATABASE_VERSION = 1;

export async function migrateDB(db: SQLiteDatabase) {
  const result = await db.getFirstAsync<{
    user_version: number;
  }>("PRAGMA user_version");

  const currentDBVersion = result?.user_version ?? 0;

  if (currentDBVersion >= DATABASE_VERSION) {
    return;
  }

  if (currentDBVersion === 0) {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;

      CREATE TABLE IF NOT EXISTS notes (
        id TEXT PRIMARY KEY NOT NULL,
        userId TEXT NOT NULL,
        title TEXT NOT NULL,
        description TEXT,
        imageUri TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending'
          CHECK (status IN ('pending', 'synced')),
        createdAt INTEGER NOT NULL,
        updatedAt INTEGER NOT NULL,
        pinned INTEGER NOT NULL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS sync_queue (
        id TEXT PRIMARY KEY NOT NULL,
        noteId TEXT NOT NULL,
        userId TEXT NOT NULL,
        operation TEXT NOT NULL
          CHECK (operation IN ('CREATE', 'UPDATE', 'DELETE', 'TOGGLE_PIN')),
        payload TEXT,
        createdAt INTEGER NOT NULL,
        retryCount INTEGER NOT NULL DEFAULT 0
      );

      CREATE INDEX IF NOT EXISTS idx_queue_userId
      ON sync_queue(userId);

      CREATE INDEX IF NOT EXISTS idx_sync_queue_createdAt
      ON sync_queue(createdAt);
    `);
  }

  await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
}
