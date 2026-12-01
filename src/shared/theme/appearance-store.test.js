import { beforeEach, expect, jest, test } from '@jest/globals';
import { getAppearancePreference, saveAppearancePreference } from './appearance-store.ts';
import { darkColors } from './tokens.ts';

let savedAppearance;
const mockDatabase = {
  execAsync: jest.fn(async () => undefined),
  getFirstAsync: jest.fn(async () => savedAppearance ? { value: savedAppearance } : null),
  runAsync: jest.fn(async (_sql, value) => { savedAppearance = value; }),
};

jest.mock('expo-sqlite', () => ({ openDatabaseAsync: async () => mockDatabase }));

beforeEach(() => {
  savedAppearance = undefined;
  mockDatabase.execAsync.mockClear();
  mockDatabase.getFirstAsync.mockClear();
  mockDatabase.runAsync.mockClear();
});

test('appearance defaults to System and persists a selected mode in app_meta', async () => {
  await expect(getAppearancePreference()).resolves.toBe('system');
  await saveAppearancePreference('dark');
  await expect(getAppearancePreference()).resolves.toBe('dark');
  expect(mockDatabase.execAsync).toHaveBeenCalledWith(expect.stringContaining('app_meta'));
  expect(mockDatabase.runAsync).toHaveBeenCalledWith(expect.stringContaining('ON CONFLICT'), 'dark');
});

test('an unsupported saved preference safely falls back to System', async () => {
  savedAppearance = 'sepia';
  await expect(getAppearancePreference()).resolves.toBe('system');
});

function luminance(hex) {
  const channels = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

test('dark mode primary and secondary text retain AA contrast on canvas and cards', () => {
  const pairs = [darkColors.textPrimary, darkColors.textSecondary].flatMap((foreground) => [darkColors.background, darkColors.surface].map((background) => [foreground, background]));
  for (const [foreground, background] of pairs) {
    const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
    expect((values[0] + 0.05) / (values[1] + 0.05)).toBeGreaterThanOrEqual(4.5);
  }
});
