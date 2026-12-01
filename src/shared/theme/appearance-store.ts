import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

export type AppearancePreference = 'system' | 'light' | 'dark';

let databasePromise: Promise<SQLiteDatabase> | null = null;

function getDatabase() {
  if (!databasePromise) {
    databasePromise = openDatabaseAsync('pawximity.db').then(async (database) => {
      await database.execAsync('CREATE TABLE IF NOT EXISTS app_meta (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL)');
      return database;
    }).catch((error: unknown) => {
      databasePromise = null;
      throw error;
    });
  }
  return databasePromise;
}

export async function getAppearancePreference(): Promise<AppearancePreference> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<{ value: string }>("SELECT value FROM app_meta WHERE key = 'appearance'");
  return row?.value === 'light' || row?.value === 'dark' ? row.value : 'system';
}

export async function saveAppearancePreference(preference: AppearancePreference): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    "INSERT INTO app_meta (key, value) VALUES ('appearance', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    preference,
  );
}
