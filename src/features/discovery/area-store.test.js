import { beforeEach, expect, jest, test } from '@jest/globals';
import { getSelectedArea, saveSelectedArea } from './area-store.ts';

let selectedArea;
const mockDatabase = {
  execAsync: jest.fn(async () => undefined),
  getFirstAsync: jest.fn(async () => selectedArea ? { value: selectedArea } : null),
  runAsync: jest.fn(async (_sql, value) => { selectedArea = value; }),
};

jest.mock('expo-sqlite', () => ({ openDatabaseAsync: async () => mockDatabase }));

beforeEach(() => {
  selectedArea = undefined;
  mockDatabase.execAsync.mockClear();
  mockDatabase.getFirstAsync.mockClear();
  mockDatabase.runAsync.mockClear();
});

test('defaults to All Philippines until a selection has been persisted', async () => {
  await expect(getSelectedArea()).resolves.toBe('All Philippines');
});

test('persists and reloads nationwide and specific area selections', async () => {
  await saveSelectedArea('All Philippines');
  await expect(getSelectedArea()).resolves.toBe('All Philippines');

  await saveSelectedArea('Alaminos City, Pangasinan');
  await expect(getSelectedArea()).resolves.toBe('Alaminos City, Pangasinan');
  expect(mockDatabase.runAsync).toHaveBeenLastCalledWith(expect.stringContaining('ON CONFLICT'), 'Alaminos City, Pangasinan');
});
