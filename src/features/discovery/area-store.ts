import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

const DEFAULT_AREA = 'All Philippines';
let databasePromise: Promise<SQLiteDatabase> | null = null;

function getDatabase() {
  if (!databasePromise) {
    databasePromise = openDatabaseAsync('pawximity.db')
      .then(async (database) => {
        await database.execAsync('CREATE TABLE IF NOT EXISTS app_settings (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL)');
        return database;
      })
      .catch((error: unknown) => {
        databasePromise = null;
        throw error;
      });
  }
  return databasePromise;
}

export async function getSelectedArea(): Promise<string> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<{ value: string }>("SELECT value FROM app_settings WHERE key = 'selected_area'");
  return row?.value ?? DEFAULT_AREA;
}

export async function saveSelectedArea(area: string): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    "INSERT INTO app_settings (key, value) VALUES ('selected_area', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    area,
  );
}
