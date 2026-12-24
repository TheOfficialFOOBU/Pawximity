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
  photoUri: string | null;
  updatedAt: string;
};

export type PetProfileInput = Omit<PetProfile, 'id' | 'updatedAt' | 'photoUri'> & { photoUri?: string | null };

export type ReminderCategory = 'Vaccine' | 'Deworming' | 'Tick & Flea' | 'Grooming' | 'Checkup';

export type CareReminder = {
  id: string;
  petId: string;
  title: string;
  category: ReminderCategory;
  dueDate: string;
  repeatIntervalDays: number | null;
  completedAt: string | null;
  notificationId: string | null;
  updatedAt: string;
};

export type CareReminderInput = Pick<CareReminder, 'petId' | 'title' | 'category' | 'dueDate' | 'repeatIntervalDays'>;

type PetRow = {
  id: string;
  name: string;
  species: PetSpecies;
  breed: string | null;
  birth_date: string | null;
  age_label: string | null;
  weight_kg: number | null;
  care_notes: string | null;
  photo_uri: string | null;
  updated_at: string;
};

type CareReminderRow = {
  id: string;
  pet_id: string;
  title: string;
  category: ReminderCategory;
  due_date: string;
  repeat_interval_days: number | null;
  completed_at: string | null;
  notification_id: string | null;
  updated_at: string;
};

let databasePromise: Promise<SQLiteDatabase> | null = null;

function getDatabase() {
  if (!databasePromise) {
    databasePromise = openDatabaseAsync('pawximity.db')
      .then(async (database) => {
        await database.execAsync(
          'PRAGMA foreign_keys = ON; CREATE TABLE IF NOT EXISTS pets (id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL, species TEXT NOT NULL, breed TEXT, birth_date TEXT, age_label TEXT, weight_kg REAL, care_notes TEXT, photo_uri TEXT, updated_at TEXT NOT NULL); CREATE TABLE IF NOT EXISTS care_reminders (id TEXT PRIMARY KEY NOT NULL, pet_id TEXT NOT NULL REFERENCES pets(id) ON DELETE CASCADE, title TEXT NOT NULL, category TEXT NOT NULL, due_date TEXT NOT NULL, repeat_interval_days INTEGER, completed_at TEXT, notification_id TEXT, updated_at TEXT NOT NULL)',
        );
        const petColumns = await database.getAllAsync<{ name: string }>('PRAGMA table_info(pets)');
        if (!petColumns.some(({ name }) => name === 'photo_uri')) {
          await database.execAsync('ALTER TABLE pets ADD COLUMN photo_uri TEXT');
        }
        const reminderColumns = await database.getAllAsync<{ name: string }>('PRAGMA table_info(care_reminders)');
        if (!reminderColumns.some(({ name }) => name === 'updated_at')) {
          await database.execAsync("ALTER TABLE care_reminders ADD COLUMN updated_at TEXT; UPDATE care_reminders SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE updated_at IS NULL;");
        }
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
    photoUri: row.photo_uri ?? null,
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
    photoUri: input.photoUri ?? null,
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    name,
    updatedAt: new Date().toISOString(),
  };
  const database = await getDatabase();
  await database.runAsync(
    'INSERT INTO pets (id, name, species, breed, birth_date, age_label, weight_kg, care_notes, photo_uri, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    pet.id, pet.name, pet.species, pet.breed, pet.birthDate, pet.ageLabel, pet.weightKg, pet.careNotes, pet.photoUri, pet.updatedAt,
  );
  return pet;
}

export async function updatePet(id: string, input: PetProfileInput): Promise<void> {
  const name = input.name.trim();
  if (!name) throw new Error('A pet name is required.');
  const database = await getDatabase();
  await database.runAsync(
    'UPDATE pets SET name = ?, species = ?, breed = ?, birth_date = ?, age_label = ?, weight_kg = ?, care_notes = ?, photo_uri = ?, updated_at = ? WHERE id = ?',
    name, input.species, input.breed, input.birthDate, input.ageLabel, input.weightKg, input.careNotes, input.photoUri ?? null, new Date().toISOString(), id,
  );
}

export async function restoreBackupPets(pets: PetProfile[]): Promise<void> {
  const database = await getDatabase();
  await database.withExclusiveTransactionAsync(async (transaction) => {
    for (const pet of pets) {
      await transaction.runAsync(
        'INSERT INTO pets (id, name, species, breed, birth_date, age_label, weight_kg, care_notes, photo_uri, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET name = excluded.name, species = excluded.species, breed = excluded.breed, birth_date = excluded.birth_date, age_label = excluded.age_label, weight_kg = excluded.weight_kg, care_notes = excluded.care_notes, photo_uri = COALESCE(excluded.photo_uri, pets.photo_uri), updated_at = excluded.updated_at',
        pet.id, pet.name, pet.species, pet.breed, pet.birthDate, pet.ageLabel, pet.weightKg, pet.careNotes, pet.photoUri ?? null, pet.updatedAt,
      );
    }
  });
}

export async function deletePet(id: string): Promise<void> {
  const database = await getDatabase();
  await database.withExclusiveTransactionAsync(async (transaction) => {
    await transaction.runAsync('DELETE FROM care_reminders WHERE pet_id = ?', id);
    await transaction.runAsync('DELETE FROM pets WHERE id = ?', id);
  });
}

function reminderFromRow(row: CareReminderRow): CareReminder {
  return {
    id: row.id,
    petId: row.pet_id,
    title: row.title,
    category: row.category,
    dueDate: row.due_date,
    repeatIntervalDays: row.repeat_interval_days,
    completedAt: row.completed_at,
    notificationId: row.notification_id,
    updatedAt: row.updated_at,
  };
}

function validateReminder(input: CareReminderInput) {
  if (!input.petId) throw new Error('A pet is required for this reminder.');
  if (!input.title.trim()) throw new Error('Enter a reminder title.');
  if (!['Vaccine', 'Deworming', 'Tick & Flea', 'Grooming', 'Checkup'].includes(input.category)) {
    throw new Error('Choose a reminder category.');
  }
  const parsedDueDate = new Date(`${input.dueDate}T00:00:00.000Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.dueDate) || !Number.isFinite(parsedDueDate.getTime()) || parsedDueDate.toISOString().slice(0, 10) !== input.dueDate) {
    throw new Error('Enter a valid due date in YYYY-MM-DD format.');
  }
  if (input.repeatIntervalDays !== null && (!Number.isInteger(input.repeatIntervalDays) || input.repeatIntervalDays < 1)) {
    throw new Error('Repeat interval must be a whole number of days.');
  }
}

function newReminderId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

async function insertReminder(database: Pick<SQLiteDatabase, 'runAsync'>, reminder: CareReminder) {
  await database.runAsync(
    'INSERT INTO care_reminders (id, pet_id, title, category, due_date, repeat_interval_days, completed_at, notification_id, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    reminder.id, reminder.petId, reminder.title, reminder.category, reminder.dueDate,
    reminder.repeatIntervalDays, reminder.completedAt, reminder.notificationId, reminder.updatedAt,
  );
}

export async function listCareReminders(petId?: string): Promise<CareReminder[]> {
  const database = await getDatabase();
  const rows = petId
    ? await database.getAllAsync<CareReminderRow>('SELECT * FROM care_reminders WHERE pet_id = ? ORDER BY due_date', petId)
    : await database.getAllAsync<CareReminderRow>('SELECT * FROM care_reminders ORDER BY due_date');
  return rows.map(reminderFromRow);
}

export async function clearCompletedCareReminders(): Promise<void> {
  await (await getDatabase()).runAsync('DELETE FROM care_reminders WHERE completed_at IS NOT NULL');
}

export async function createCareReminder(input: CareReminderInput): Promise<CareReminder> {
  validateReminder(input);
  const reminder: CareReminder = {
    ...input,
    title: input.title.trim(),
    id: newReminderId(),
    completedAt: null,
    notificationId: null,
    updatedAt: new Date().toISOString(),
  };
  await insertReminder(await getDatabase(), reminder);
  return reminder;
}

export async function updateCareReminder(id: string, input: CareReminderInput): Promise<CareReminder> {
  validateReminder(input);
  const database = await getDatabase();
  await database.runAsync(
    'UPDATE care_reminders SET pet_id = ?, title = ?, category = ?, due_date = ?, repeat_interval_days = ?, updated_at = ? WHERE id = ?',
    input.petId, input.title.trim(), input.category, input.dueDate, input.repeatIntervalDays, new Date().toISOString(), id,
  );
  const row = await database.getFirstAsync<CareReminderRow>('SELECT * FROM care_reminders WHERE id = ?', id);
  if (!row) throw new Error('This reminder could not be found.');
  return reminderFromRow(row);
}

export async function restoreBackupCareReminders(reminders: CareReminder[]): Promise<void> {
  const database = await getDatabase();
  await database.withExclusiveTransactionAsync(async (transaction) => {
    for (const reminder of reminders) {
      await transaction.runAsync(
        'INSERT INTO care_reminders (id, pet_id, title, category, due_date, repeat_interval_days, completed_at, notification_id, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, NULL, ?) ON CONFLICT(id) DO UPDATE SET pet_id = excluded.pet_id, title = excluded.title, category = excluded.category, due_date = excluded.due_date, repeat_interval_days = excluded.repeat_interval_days, completed_at = excluded.completed_at, notification_id = CASE WHEN care_reminders.due_date = excluded.due_date THEN care_reminders.notification_id ELSE NULL END, updated_at = excluded.updated_at',
        reminder.id, reminder.petId, reminder.title, reminder.category, reminder.dueDate, reminder.repeatIntervalDays, reminder.completedAt, reminder.updatedAt,
      );
    }
  });
}

export async function setCareReminderNotificationId(id: string, notificationId: string | null): Promise<void> {
  const database = await getDatabase();
  await database.runAsync('UPDATE care_reminders SET notification_id = ? WHERE id = ?', notificationId, id);
}

function dateAfterDays(date: Date, days: number) {
  const next = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
}

export async function completeCareReminder(id: string, completedAt = new Date().toISOString()): Promise<CareReminder | null> {
  const completedDate = new Date(completedAt);
  if (!Number.isFinite(completedDate.getTime())) throw new Error('A valid completion time is required.');
  const database = await getDatabase();
  let nextReminder: CareReminder | null = null;

  await database.withExclusiveTransactionAsync(async (transaction) => {
    const row = await transaction.getFirstAsync<CareReminderRow>('SELECT * FROM care_reminders WHERE id = ?', id);
    if (!row || row.completed_at) return;

    await transaction.runAsync('UPDATE care_reminders SET completed_at = ?, updated_at = ? WHERE id = ?', completedAt, completedAt, id);
    if (!row.repeat_interval_days) return;

    nextReminder = {
      id: newReminderId(),
      petId: row.pet_id,
      title: row.title,
      category: row.category,
      dueDate: dateAfterDays(completedDate, row.repeat_interval_days),
      repeatIntervalDays: row.repeat_interval_days,
      completedAt: null,
      notificationId: null,
      updatedAt: completedAt,
    };
    await insertReminder(transaction, nextReminder);
  });

  return nextReminder;
}
