import * as SQLite from 'expo-sqlite';

const DATABASE_NAME = 'kombinist.db';

/**
 * Ordered schema migrations. Index `n` upgrades the schema from version `n`
 * to `n + 1`. Only ever append; never edit a migration that has shipped.
 *
 * Column names and types mirror the planned Supabase (Postgres) tables.
 */
const MIGRATIONS: string[] = [
  `CREATE TABLE IF NOT EXISTS clothing_items (
     id TEXT PRIMARY KEY NOT NULL,
     category TEXT NOT NULL,
     primary_color TEXT NOT NULL,
     secondary_color TEXT,
     name TEXT,
     image_path TEXT NOT NULL,
     created_at TEXT NOT NULL,
     updated_at TEXT NOT NULL
   );
   CREATE INDEX IF NOT EXISTS idx_clothing_items_category ON clothing_items (category);`,

  // v2: saved outfits (MVP step 3). Referential cleanup is done by
  // SQLiteOutfitRepository (the user chooses what happens to outfits when a
  // piece is deleted), so no foreign keys here; Postgres can add them later.
  `CREATE TABLE IF NOT EXISTS outfits (
     id TEXT PRIMARY KEY NOT NULL,
     name TEXT,
     removed_item_count INTEGER NOT NULL DEFAULT 0,
     created_at TEXT NOT NULL,
     updated_at TEXT NOT NULL
   );
   CREATE TABLE IF NOT EXISTS outfit_items (
     outfit_id TEXT NOT NULL,
     item_id TEXT NOT NULL,
     position INTEGER NOT NULL,
     PRIMARY KEY (outfit_id, item_id)
   );
   CREATE INDEX IF NOT EXISTS idx_outfit_items_item ON outfit_items (item_id);`,
];

async function migrate(db: SQLite.SQLiteDatabase) {
  await db.execAsync('PRAGMA journal_mode = WAL;');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;

  for (let version = current; version < MIGRATIONS.length; version++) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(MIGRATIONS[version]);
      await db.execAsync(`PRAGMA user_version = ${version + 1}`);
    });
  }
}

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

/** Opens the database once and runs pending migrations. */
export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
      await migrate(db);
      return db;
    })().catch((error) => {
      databasePromise = null;
      throw error;
    });
  }
  return databasePromise;
}
