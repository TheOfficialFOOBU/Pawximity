import { beforeEach, expect, jest, test } from '@jest/globals';
import { listSavedProviders, removeSavedProvider, saveProvider } from './store.ts';

const mockRows = new Map();
const mockDatabase = {
  execAsync: jest.fn(async () => undefined),
  getAllAsync: jest.fn(async () => [...mockRows.values()].map((provider_json) => ({ provider_json }))),
  runAsync: jest.fn(async (sql, id, provider_json) => {
    if (sql.startsWith('INSERT')) mockRows.set(id, provider_json);
    if (sql.startsWith('DELETE')) mockRows.delete(id);
  }),
};

jest.mock('expo-sqlite', () => ({
  openDatabaseAsync: async () => mockDatabase,
}));

const provider = { id: 'provider-1', slug: 'clinic-one', name: 'Clinic One' };

beforeEach(() => {
  mockRows.clear();
  mockDatabase.execAsync.mockClear();
  mockDatabase.getAllAsync.mockClear();
  mockDatabase.runAsync.mockClear();
});

test('saves a provider and reloads its persisted record', async () => {
  await saveProvider(provider);

  await expect(listSavedProviders()).resolves.toEqual([provider]);
});

test('unsaves a provider', async () => {
  await saveProvider(provider);
  await removeSavedProvider(provider.id);

  await expect(listSavedProviders()).resolves.toEqual([]);
});

test('upserting the same provider prevents duplicates and refreshes its snapshot', async () => {
  await saveProvider(provider);
  await saveProvider({ ...provider, name: 'Updated Clinic One' });

  await expect(listSavedProviders()).resolves.toEqual([{ ...provider, name: 'Updated Clinic One' }]);
});
