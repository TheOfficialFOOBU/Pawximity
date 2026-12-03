import { beforeEach, expect, jest, test } from '@jest/globals';
import { Platform } from 'react-native';
import { pickOptionalPhoto } from './pickOptionalPhoto.ts';

const mockRequestPermission = jest.fn();
const mockLaunchPicker = jest.fn();

jest.mock('expo-image-picker', () => ({
  requestMediaLibraryPermissionsAsync: (...args) => mockRequestPermission(...args),
  launchImageLibraryAsync: (...args) => mockLaunchPicker(...args),
}));

beforeEach(() => {
  Platform.OS = 'android';
  mockRequestPermission.mockReset();
  mockLaunchPicker.mockReset().mockResolvedValue({ canceled: true, assets: [] });
});

test('Android opens the system photo picker without broad library permission', async () => {
  await expect(pickOptionalPhoto()).resolves.toEqual({ status: 'cancelled' });
  expect(mockRequestPermission).not.toHaveBeenCalled();
  expect(mockLaunchPicker).toHaveBeenCalledWith(expect.objectContaining({ mediaTypes: ['images'] }));
});

test('iOS requests photo-library permission before opening the picker', async () => {
  Platform.OS = 'ios';
  mockRequestPermission.mockResolvedValue({ granted: false });

  await expect(pickOptionalPhoto()).resolves.toEqual({ status: 'denied' });
  expect(mockLaunchPicker).not.toHaveBeenCalled();
});
