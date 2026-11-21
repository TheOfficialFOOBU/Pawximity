import { beforeEach, expect, jest, test } from '@jest/globals';
import { mergeBackupData, syncBackup } from './backup.ts';

const mockGetSession = jest.fn();
const mockFrom = jest.fn();

jest.mock('@/lib/supabase', () => ({ supabase: { auth: { getSession: (...args) => mockGetSession(...args) }, from: (...args) => mockFrom(...args) } }));
jest.mock('@/features/pets/store', () => ({
  listCareReminders: jest.fn(), listPets: jest.fn(), restoreBackupCareReminders: jest.fn(), restoreBackupPets: jest.fn(),
}));
jest.mock('@/features/saved/store', () => ({ listSavedProviders: jest.fn(), saveProvider: jest.fn() }));
jest.mock('expo-sqlite', () => ({ openDatabaseAsync: jest.fn() }));

beforeEach(() => {
  mockGetSession.mockReset();
  mockFrom.mockReset();
});

test('uploads local-only pets, reminders, and saved providers while restoring cloud-only records', () => {
  const local = {
    pets: [{ id: 'local-pet', updatedAt: '2026-01-01T00:00:00.000Z' }],
    reminders: [{ id: 'local-reminder', updatedAt: '2026-01-01T00:00:00.000Z' }],
    savedProviderIds: ['local-provider'],
  };
  const cloud = {
    pets: [{ id: 'cloud-pet', updatedAt: '2026-01-02T00:00:00.000Z' }],
    reminders: [{ id: 'cloud-reminder', updatedAt: '2026-01-02T00:00:00.000Z' }],
    savedProviderIds: ['cloud-provider'],
  };

  expect(mergeBackupData(local, cloud)).toEqual({
    uploadPets: local.pets,
    restorePets: cloud.pets,
    uploadReminders: local.reminders,
    restoreReminders: cloud.reminders,
    uploadSavedProviderIds: ['local-provider'],
    restoreSavedProviderIds: ['cloud-provider'],
  });
});

test('keeps the newer version of matching pets and reminders', () => {
  const old = { id: 'same', updatedAt: '2026-01-01T00:00:00.000Z', value: 'old' };
  const fresh = { ...old, updatedAt: '2026-01-02T00:00:00.000Z', value: 'fresh' };

  expect(mergeBackupData({ pets: [fresh], reminders: [fresh], savedProviderIds: [] }, {
    pets: [old], reminders: [old], savedProviderIds: [],
  })).toMatchObject({ uploadPets: [fresh], uploadReminders: [fresh], restorePets: [], restoreReminders: [] });
  expect(mergeBackupData({ pets: [old], reminders: [old], savedProviderIds: [] }, {
    pets: [fresh], reminders: [fresh], savedProviderIds: [],
  })).toMatchObject({ uploadPets: [], uploadReminders: [], restorePets: [fresh], restoreReminders: [fresh] });
});

test('does not query or alter backup data while signed out', async () => {
  mockGetSession.mockResolvedValue({ data: { session: null }, error: null });

  await expect(syncBackup()).resolves.toBe('signed-out');
  expect(mockFrom).not.toHaveBeenCalled();
});
