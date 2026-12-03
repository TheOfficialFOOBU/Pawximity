import { expect, jest, test, beforeEach } from '@jest/globals';
import { authStorage } from './auth-storage.ts';

const mockSecureValues = new Map();
const mockLegacyValues = new Map();
const mockDatabase = {
  execAsync: jest.fn(async () => {}),
  getFirstAsync: jest.fn(async (_query, key) => mockLegacyValues.has(key) ? { value: mockLegacyValues.get(key) } : null),
  runAsync: jest.fn(async (query, key, value) => {
    if (query.startsWith('DELETE')) mockLegacyValues.delete(key);
    if (query.startsWith('INSERT')) mockLegacyValues.set(key, value);
  }),
};

jest.mock('expo-secure-store', () => ({
  getItemAsync: async (key) => mockSecureValues.get(key) ?? null,
  setItemAsync: async (key, value) => { mockSecureValues.set(key, value); },
  deleteItemAsync: async (key) => { mockSecureValues.delete(key); },
}));
jest.mock('expo-sqlite', () => ({ openDatabaseAsync: async () => mockDatabase }));

beforeEach(() => {
  mockSecureValues.clear();
  mockLegacyValues.clear();
  mockDatabase.execAsync.mockClear();
  mockDatabase.getFirstAsync.mockClear();
  mockDatabase.runAsync.mockClear();
});

test('migrates an existing session from SQLite into secure storage', async () => {
  mockLegacyValues.set('session', 'legacy-session');

  await expect(authStorage.getItem('session')).resolves.toBe('legacy-session');
  expect(mockSecureValues.get('session')).toBe('legacy-session');
  expect(mockLegacyValues.has('session')).toBe(false);
});

test('prefers secure storage and removes a stale SQLite copy', async () => {
  mockSecureValues.set('session', 'secure-session');
  mockLegacyValues.set('session', 'legacy-session');

  await expect(authStorage.getItem('session')).resolves.toBe('secure-session');
  expect(mockLegacyValues.has('session')).toBe(false);
});

test('writes and deletes auth sessions only in secure storage and clears legacy data', async () => {
  await authStorage.setItem('session', 'secure-session');
  expect(mockSecureValues.get('session')).toBe('secure-session');
  expect(mockDatabase.runAsync).not.toHaveBeenCalled();

  mockLegacyValues.set('session', 'legacy-session');
  await authStorage.removeItem('session');
  expect(mockSecureValues.has('session')).toBe(false);
  expect(mockLegacyValues.has('session')).toBe(false);
});
