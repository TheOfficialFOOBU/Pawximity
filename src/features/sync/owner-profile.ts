import { openDatabaseAsync } from 'expo-sqlite';

export type OwnerProfile = {
  displayName: string;
  homeArea: string;
  photoUri: string | null;
  updatedAt: string | null;
};

export type OwnerProfileInput = Pick<OwnerProfile, 'displayName' | 'homeArea' | 'photoUri'>;

const emptyProfile: OwnerProfile = {
  displayName: '',
  homeArea: 'All Philippines',
  photoUri: null,
  updatedAt: null,
};

export async function getOwnerProfile(): Promise<OwnerProfile> {
  const database = await openDatabaseAsync('pawximity.db');
  await database.execAsync('CREATE TABLE IF NOT EXISTS owner_profile (id INTEGER PRIMARY KEY CHECK (id = 1), display_name TEXT NOT NULL, home_area TEXT NOT NULL, photo_uri TEXT, updated_at TEXT NOT NULL)');
  const row = await database.getFirstAsync<{ display_name: string; home_area: string; photo_uri: string | null; updated_at: string }>(
    'SELECT display_name, home_area, photo_uri, updated_at FROM owner_profile WHERE id = 1',
  );
  return row ? {
    displayName: row.display_name,
    homeArea: row.home_area,
    photoUri: row.photo_uri,
    updatedAt: row.updated_at,
  } : emptyProfile;
}

export async function saveOwnerProfile(input: OwnerProfileInput, updatedAt = new Date().toISOString()): Promise<OwnerProfile> {
  const profile = {
    ...input,
    displayName: input.displayName.trim(),
    homeArea: input.homeArea.trim() || 'All Philippines',
    updatedAt,
  };
  const database = await openDatabaseAsync('pawximity.db');
  await database.execAsync('CREATE TABLE IF NOT EXISTS owner_profile (id INTEGER PRIMARY KEY CHECK (id = 1), display_name TEXT NOT NULL, home_area TEXT NOT NULL, photo_uri TEXT, updated_at TEXT NOT NULL)');
  await database.runAsync(
    'INSERT INTO owner_profile (id, display_name, home_area, photo_uri, updated_at) VALUES (1, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET display_name = excluded.display_name, home_area = excluded.home_area, photo_uri = excluded.photo_uri, updated_at = excluded.updated_at',
    profile.displayName, profile.homeArea, profile.photoUri, profile.updatedAt,
  );
  return profile;
}
