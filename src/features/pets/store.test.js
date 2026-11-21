import { beforeEach, expect, jest, test } from '@jest/globals';
import { createPet, deletePet, listPets, updatePet } from './store.ts';

const mockRows = new Map();
const mockDatabase = {
  execAsync: jest.fn(async () => undefined),
  getAllAsync: jest.fn(async () => [...mockRows.values()]),
  runAsync: jest.fn(async (sql, ...values) => {
    if (sql.startsWith('INSERT')) {
      const [id, name, species, breed, birth_date, age_label, weight_kg, care_notes, updated_at] = values;
      mockRows.set(id, { id, name, species, breed, birth_date, age_label, weight_kg, care_notes, updated_at });
    }
    if (sql.startsWith('UPDATE')) {
      const [name, species, breed, birth_date, age_label, weight_kg, care_notes, updated_at, id] = values;
      mockRows.set(id, { ...mockRows.get(id), name, species, breed, birth_date, age_label, weight_kg, care_notes, updated_at });
    }
    if (sql.startsWith('DELETE')) mockRows.delete(values[0]);
  }),
};

jest.mock('expo-sqlite', () => ({ openDatabaseAsync: async () => mockDatabase }));

const profile = {
  name: 'Mochi', species: 'Cat', breed: 'Domestic shorthair', birthDate: null,
  ageLabel: '2 years old', weightKg: 4.5, careNotes: 'Sensitive to chicken',
};

beforeEach(() => {
  mockRows.clear();
  mockDatabase.execAsync.mockClear();
  mockDatabase.getAllAsync.mockClear();
  mockDatabase.runAsync.mockClear();
});

test('creates a pet and reloads its persisted profile', async () => {
  const created = await createPet(profile);

  await expect(listPets()).resolves.toEqual([created]);
  expect(created).toMatchObject(profile);
  expect(created.id).toBeTruthy();
  expect(created.updatedAt).toBeTruthy();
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
