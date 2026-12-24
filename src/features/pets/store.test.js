import { beforeEach, expect, jest, test } from '@jest/globals';
import { clearCompletedCareReminders, completeCareReminder, createCareReminder, createPet, deletePet, listCareReminders, listPets, updatePet } from './store.ts';

const mockRows = new Map();
const mockReminderRows = new Map();
const mockDatabase = {
  execAsync: jest.fn(async () => undefined),
  getAllAsync: jest.fn(async (sql, ...values) => {
    if (sql.startsWith('PRAGMA table_info(pets)')) return [{ name: 'photo_uri' }];
    if (sql.startsWith('PRAGMA table_info(care_reminders)')) return [{ name: 'updated_at' }];
    if (sql.includes('care_reminders')) {
      const reminders = [...mockReminderRows.values()];
      return values.length ? reminders.filter((reminder) => reminder.pet_id === values[0]) : reminders;
    }
    return [...mockRows.values()];
  }),
  getFirstAsync: jest.fn(async (_sql, id) => mockReminderRows.get(id) ?? null),
  withExclusiveTransactionAsync: jest.fn(async (callback) => callback(mockDatabase)),
  runAsync: jest.fn(async (sql, ...values) => {
    if (sql.startsWith('INSERT INTO pets')) {
      const [id, name, species, breed, birth_date, age_label, weight_kg, care_notes, photo_uri, updated_at] = values;
      mockRows.set(id, { id, name, species, breed, birth_date, age_label, weight_kg, care_notes, photo_uri, updated_at });
    }
    if (sql.startsWith('INSERT INTO care_reminders')) {
      const [id, pet_id, title, category, due_date, repeat_interval_days, completed_at, notification_id, updated_at] = values;
      mockReminderRows.set(id, { id, pet_id, title, category, due_date, repeat_interval_days, completed_at, notification_id, updated_at });
    }
    if (sql.startsWith('UPDATE')) {
      if (sql.startsWith('UPDATE pets')) {
        const [name, species, breed, birth_date, age_label, weight_kg, care_notes, photo_uri, updated_at, id] = values;
        mockRows.set(id, { ...mockRows.get(id), name, species, breed, birth_date, age_label, weight_kg, care_notes, photo_uri, updated_at });
      }
    }
    if (sql.startsWith('UPDATE care_reminders SET completed_at')) {
      const [completed_at, updated_at, id] = values;
      mockReminderRows.set(id, { ...mockReminderRows.get(id), completed_at, updated_at });
    }
    if (sql.startsWith('DELETE FROM care_reminders')) {
      for (const [id, reminder] of mockReminderRows) {
        if (sql.includes('completed_at IS NOT NULL') ? Boolean(reminder.completed_at) : reminder.pet_id === values[0]) mockReminderRows.delete(id);
      }
    }
    if (sql.startsWith('DELETE FROM pets')) mockRows.delete(values[0]);
  }),
};

jest.mock('expo-sqlite', () => ({ openDatabaseAsync: async () => mockDatabase }));

const profile = {
  name: 'Mochi', species: 'Cat', breed: 'Domestic shorthair', birthDate: null,
  ageLabel: '2 years old', weightKg: 4.5, careNotes: 'Sensitive to chicken',
};

beforeEach(() => {
  mockRows.clear();
  mockReminderRows.clear();
  mockDatabase.execAsync.mockClear();
  mockDatabase.getAllAsync.mockClear();
  mockDatabase.getFirstAsync.mockClear();
  mockDatabase.withExclusiveTransactionAsync.mockClear();
  mockDatabase.runAsync.mockClear();
});

test('creates a pet and reloads its persisted profile', async () => {
  const created = await createPet(profile);

  await expect(listPets()).resolves.toEqual([created]);
  expect(created).toMatchObject(profile);
  expect(created.id).toBeTruthy();
  expect(created.updatedAt).toBeTruthy();
});

test('pet photo is optional, persistable, and removable', async () => {
  const withoutPhoto = await createPet(profile);
  expect(withoutPhoto.photoUri).toBeNull();

  await updatePet(withoutPhoto.id, { ...profile, photoUri: 'file:///pet-photo.jpg' });
  await expect(listPets()).resolves.toMatchObject([{ photoUri: 'file:///pet-photo.jpg' }]);
  await updatePet(withoutPhoto.id, { ...profile, photoUri: null });
  await expect(listPets()).resolves.toMatchObject([{ photoUri: null }]);
});

test('updates an existing pet profile', async () => {
  const created = await createPet(profile);
  await updatePet(created.id, { ...profile, name: 'Mochi Bean', weightKg: 5 });

  await expect(listPets()).resolves.toEqual([{ ...created, name: 'Mochi Bean', weightKg: 5, updatedAt: expect.any(String) }]);
});

test('deletes a pet profile', async () => {
  const created = await createPet(profile);
  await deletePet(created.id);

  await expect(listPets()).resolves.toEqual([]);
});

test('requires a pet name at the store boundary', async () => {
  await expect(createPet({ ...profile, name: '  ' })).rejects.toThrow('A pet name is required.');
  expect(mockDatabase.runAsync).not.toHaveBeenCalled();
});

test('creates and reloads a pet care reminder from SQLite', async () => {
  const pet = await createPet(profile);
  const reminder = await createCareReminder({
    petId: pet.id,
    title: 'Rabies Booster',
    category: 'Vaccine',
    dueDate: '2027-03-04',
    repeatIntervalDays: null,
  });

  await expect(listCareReminders(pet.id)).resolves.toEqual([reminder]);
});

test('marking a recurring reminder done creates its next due date', async () => {
  const pet = await createPet(profile);
  const reminder = await createCareReminder({
    petId: pet.id,
    title: 'Tick & Flea',
    category: 'Tick & Flea',
    dueDate: '2027-03-04',
    repeatIntervalDays: 30,
  });

  const next = await completeCareReminder(reminder.id, '2027-03-04T08:00:00.000Z');

  expect(next).toMatchObject({ petId: pet.id, title: 'Tick & Flea', dueDate: '2027-04-03', repeatIntervalDays: 30 });
  const saved = await listCareReminders(pet.id);
  expect(saved.find(({ id }) => id === reminder.id)?.completedAt).toBe('2027-03-04T08:00:00.000Z');
  expect(saved).toContainEqual(next);
});

test('completed care history can be cleared without removing upcoming reminders', async () => {
  const pet = await createPet(profile);
  const completed = await createCareReminder({ petId: pet.id, title: 'Checkup', category: 'Checkup', dueDate: '2027-03-04', repeatIntervalDays: null });
  const upcoming = await createCareReminder({ petId: pet.id, title: 'Grooming', category: 'Grooming', dueDate: '2027-03-14', repeatIntervalDays: null });
  await completeCareReminder(completed.id, '2027-03-04T08:00:00.000Z');

  await clearCompletedCareReminders();

  await expect(listCareReminders(pet.id)).resolves.toEqual([upcoming]);
});

test('deleting a pet also deletes its care reminders', async () => {
  const pet = await createPet(profile);
  await createCareReminder({ petId: pet.id, title: 'Checkup', category: 'Checkup', dueDate: '2027-03-04', repeatIntervalDays: null });

  await deletePet(pet.id);

  await expect(listCareReminders(pet.id)).resolves.toEqual([]);
  expect(mockDatabase.withExclusiveTransactionAsync).toHaveBeenCalled();
});
