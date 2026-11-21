import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

import type { PublishedProvider } from '@/features/discovery/api/types';

type SavedProviderRow = { provider_json: string };

let databasePromise: Promise<SQLiteDatabase> | null = null;

function getDatabase() {
  if (!databasePromise) {
    databasePromise = openDatabaseAsync('pawximity.db')
      .then(async (database) => {
        await database.execAsync(
          'CREATE TABLE IF NOT EXISTS saved_providers (id TEXT PRIMARY KEY NOT NULL, provider_json TEXT NOT NULL)',
        );
        return database;
      })
      .catch((error: unknown) => {
        databasePromise = null;
        throw error;
      });
  }
  return databasePromise;
}

export async function listSavedProviders(): Promise<PublishedProvider[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<SavedProviderRow>(
    'SELECT provider_json FROM saved_providers ORDER BY rowid DESC',
  );
  return rows.map(({ provider_json }) => JSON.parse(provider_json) as PublishedProvider);
}

export async function saveProvider(provider: PublishedProvider): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    'INSERT INTO saved_providers (id, provider_json) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET provider_json = excluded.provider_json',
    provider.id,
    JSON.stringify(provider),
  );
}

export async function removeSavedProvider(providerId: string): Promise<void> {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM saved_providers WHERE id = ?', providerId);
}
