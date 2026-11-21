import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

export type PetSpecies = 'Dog' | 'Cat' | 'Other';

export type PetProfile = {
  id: string;
  name: string;
  species: PetSpecies;
  breed: string | null;
  birthDate: string | null;
  ageLabel: string | null;
  weightKg: number | null;
  careNotes: string | null;
  updatedAt: string;
};

export type PetProfileInput = Omit<PetProfile, 'id' | 'updatedAt'>;

type PetRow = {
  id: string;
  name: string;
  species: PetSpecies;
  breed: string | null;
  birth_date: string | null;
  age_label: string | null;
  weight_kg: number | null;
  care_notes: string | null;
  updated_at: string;
};

let databasePromise: Promise<SQLiteDatabase> | null = null;

function getDatabase() {
  if (!databasePromise) {
    databasePromise = openDatabaseAsync('pawximity.db')
      .then(async (database) => {
        await database.execAsync(
          'CREATE TABLE IF NOT EXISTS pets (id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL, species TEXT NOT NULL, breed TEXT, birth_date TEXT, age_label TEXT, weight_kg REAL, care_notes TEXT, updated_at TEXT NOT NULL)',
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

function fromRow(row: PetRow): PetProfile {
  return {
    id: row.id,
    name: row.name,
    species: row.species,
    breed: row.breed,
    birthDate: row.birth_date,
    ageLabel: row.age_label,
    weightKg: row.weight_kg,
    careNotes: row.care_notes,
    updatedAt: row.updated_at,
  };
}

export async function listPets(): Promise<PetProfile[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<PetRow>('SELECT * FROM pets ORDER BY updated_at DESC');
  return rows.map(fromRow);
}

export async function createPet(input: PetProfileInput): Promise<PetProfile> {
  const name = input.name.trim();
  if (!name) throw new Error('A pet name is required.');
  const pet: PetProfile = {
    ...input,
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    name,
    updatedAt: new Date().toISOString(),
  };
  const database = await getDatabase();
  await database.runAsync(
    'INSERT INTO pets (id, name, species, breed, birth_date, age_label, weight_kg, care_notes, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    pet.id, pet.name, pet.species, pet.breed, pet.birthDate, pet.ageLabel, pet.weightKg, pet.careNotes, pet.updatedAt,
  );
  return pet;
}

export async function updatePet(id: string, input: PetProfileInput): Promise<void> {
  const name = input.name.trim();
  if (!name) throw new Error('A pet name is required.');
  const database = await getDatabase();
  await database.runAsync(
    'UPDATE pets SET name = ?, species = ?, breed = ?, birth_date = ?, age_label = ?, weight_kg = ?, care_notes = ?, updated_at = ? WHERE id = ?',
    name, input.species, input.breed, input.birthDate, input.ageLabel, input.weightKg, input.careNotes, new Date().toISOString(), id,
  );
}

export async function deletePet(id: string): Promise<void> {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM pets WHERE id = ?', id);
}
