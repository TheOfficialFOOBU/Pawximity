import { beforeEach, expect, jest, test } from '@jest/globals';
import { getOwnerProfile, saveOwnerProfile } from './owner-profile.ts';

let mockRow = null;
const mockDatabase = {
  execAsync: jest.fn(async () => undefined),
  getFirstAsync: jest.fn(async () => mockRow),
  runAsync: jest.fn(async (_sql, display_name, home_area, photo_uri, updated_at) => {
    mockRow = { display_name, home_area, photo_uri, updated_at };
  }),
};

jest.mock('expo-sqlite', () => ({ openDatabaseAsync: async () => mockDatabase }));

beforeEach(() => {
  mockRow = null;
  mockDatabase.execAsync.mockClear();
  mockDatabase.getFirstAsync.mockClear();
  mockDatabase.runAsync.mockClear();
});

test('profile defaults require no owner photo and persist local fields in SQLite', async () => {
  await expect(getOwnerProfile()).resolves.toEqual({
    displayName: '', homeArea: 'All Philippines', photoUri: null, updatedAt: null,
  });

  await saveOwnerProfile({ displayName: ' Camille Reyes ', homeArea: 'Quezon City', photoUri: null }, '2026-11-29T00:00:00.000Z');
  await expect(getOwnerProfile()).resolves.toEqual({
    displayName: 'Camille Reyes', homeArea: 'Quezon City', photoUri: null, updatedAt: '2026-11-29T00:00:00.000Z',
  });
});

test('owner photo URI can be stored and cleared independently', async () => {
  await saveOwnerProfile({ displayName: 'Camille Reyes', homeArea: 'Quezon City', photoUri: 'file:///owner.jpg' });
  await expect(getOwnerProfile()).resolves.toMatchObject({ photoUri: 'file:///owner.jpg' });
  await saveOwnerProfile({ displayName: 'Camille Reyes', homeArea: 'Quezon City', photoUri: null });
  await expect(getOwnerProfile()).resolves.toMatchObject({ photoUri: null });
});
