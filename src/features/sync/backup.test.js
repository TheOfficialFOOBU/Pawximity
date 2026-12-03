import { beforeEach, expect, jest, test } from '@jest/globals';
import { deleteBackupAccount, mergeBackupData, syncBackup } from './backup.ts';

const mockGetSession = jest.fn();
const mockFrom = jest.fn();
const mockRpc = jest.fn();
const mockSignOut = jest.fn();
const mockListCareReminders = jest.fn();
const mockCancelNotification = jest.fn();
const mockRunAsync = jest.fn();
const mockWithExclusiveTransactionAsync = jest.fn(async (callback) => callback({ runAsync: mockRunAsync }));
const mockExecAsync = jest.fn();
const mockOpenDatabase = jest.fn(async () => ({ execAsync: mockExecAsync, withExclusiveTransactionAsync: mockWithExclusiveTransactionAsync }));

jest.mock('@/lib/supabase', () => ({ supabase: { auth: { getSession: (...args) => mockGetSession(...args), signOut: (...args) => mockSignOut(...args) }, rpc: (...args) => mockRpc(...args), from: (...args) => mockFrom(...args) } }));
jest.mock('@/features/pets/store', () => ({
  listCareReminders: (...args) => mockListCareReminders(...args), listPets: jest.fn(), restoreBackupCareReminders: jest.fn(), restoreBackupPets: jest.fn(),
}));
jest.mock('@/features/saved/store', () => ({ listSavedProviders: jest.fn(), saveProvider: jest.fn() }));
jest.mock('@/features/pets/notifications', () => ({ cancelCareReminderNotification: (...args) => mockCancelNotification(...args) }));
jest.mock('expo-sqlite', () => ({ openDatabaseAsync: (...args) => mockOpenDatabase(...args) }));

beforeEach(() => {
  mockGetSession.mockReset();
  mockFrom.mockReset();
  mockRpc.mockReset();
  mockSignOut.mockReset();
  mockListCareReminders.mockReset();
  mockCancelNotification.mockReset();
  mockRunAsync.mockReset();
  mockExecAsync.mockReset();
  mockWithExclusiveTransactionAsync.mockClear();
  mockOpenDatabase.mockClear();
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

test('deletes cloud account, clears local user tables, cancels reminders, then signs out locally', async () => {
  mockGetSession.mockResolvedValue({ data: { session: { user: { id: 'user-1' } } }, error: null });
  mockRpc.mockResolvedValue({ error: null });
  mockListCareReminders.mockResolvedValue([{ notificationId: 'notification-1' }, { notificationId: null }]);
  mockCancelNotification.mockResolvedValue(undefined);
  mockSignOut.mockResolvedValue({ error: null });

  await deleteBackupAccount();

  expect(mockRpc).toHaveBeenCalledWith('delete_own_account');
  expect(mockCancelNotification).toHaveBeenCalledTimes(2);
  expect(mockRunAsync.mock.calls.map(([sql]) => sql)).toEqual([
    'DELETE FROM care_reminders', 'DELETE FROM pets', 'DELETE FROM saved_providers',
    'DELETE FROM owner_profile', 'DELETE FROM sync_status',
  ]);
  expect(mockSignOut).toHaveBeenCalledWith({ scope: 'local' });
});

test('keeps local data and session when the cloud deletion request fails', async () => {
  mockGetSession.mockResolvedValue({ data: { session: { user: { id: 'user-1' } } }, error: null });
  mockRpc.mockResolvedValue({ error: new Error('offline') });

  await expect(deleteBackupAccount()).rejects.toThrow('offline');
  expect(mockOpenDatabase).not.toHaveBeenCalled();
  expect(mockSignOut).not.toHaveBeenCalled();
});
