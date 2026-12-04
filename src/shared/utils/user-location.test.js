import { jest, test, expect } from '@jest/globals';

jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: jest.fn(),
  hasServicesEnabledAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
  Accuracy: { Balanced: 3 },
}));
jest.mock('expo-modules-core', () => ({ requireOptionalNativeModule: jest.fn(() => require('expo-location')) }));

const NativeModules = require('expo-modules-core');
const Location = require('expo-location');
const { formatDistanceKm, getDistanceKm } = require('./user-location');

test('distance is zero at the same coordinates and formatted in km', () => {
  expect(getDistanceKm({ latitude: 14.5995, longitude: 120.9842 }, { latitude: 14.5995, longitude: 120.9842 })).toBe(0);
  expect(formatDistanceKm(1.24)).toBe('1.2 km away');
  expect(formatDistanceKm(12.4)).toBe('12 km away');
});

test('location requests fail closed on denial, disabled services, or API errors', async () => {
  NativeModules.requireOptionalNativeModule.mockReturnValue(null);
  expect(await require('./user-location').requestForegroundLocation()).toBeNull();
  NativeModules.requireOptionalNativeModule.mockReturnValue(Location);

  Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'denied' });
  expect(await require('./user-location').requestForegroundLocation()).toBeNull();

  Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted' });
  Location.hasServicesEnabledAsync.mockResolvedValue(false);
  expect(await require('./user-location').requestForegroundLocation()).toBeNull();

  Location.requestForegroundPermissionsAsync.mockRejectedValue(new Error('unavailable'));
  expect(await require('./user-location').requestForegroundLocation()).toBeNull();
});
