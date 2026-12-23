import { jest, test, expect } from '@jest/globals';

jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: jest.fn(),
  hasServicesEnabledAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
  getLastKnownPositionAsync: jest.fn(),
  reverseGeocodeAsync: jest.fn(),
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

test('location returns a local label when reverse geocoding succeeds and coordinates when it fails', async () => {
  NativeModules.requireOptionalNativeModule.mockReturnValue(Location);
  Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted' });
  Location.hasServicesEnabledAsync.mockResolvedValue(true);
  Location.getCurrentPositionAsync.mockResolvedValue({ coords: { latitude: 16.156, longitude: 119.981 } });
  Location.reverseGeocodeAsync.mockResolvedValue([{ district: 'Palamis', city: 'Alaminos City' }]);
  expect(await require('./user-location').requestForegroundLocation()).toEqual({ latitude: 16.156, longitude: 119.981, placeLabel: 'Palamis, Alaminos City' });
  Location.reverseGeocodeAsync.mockRejectedValue(new Error('unavailable'));
  expect(await require('./user-location').requestForegroundLocation()).toEqual({ latitude: 16.156, longitude: 119.981 });
});

test('location falls back to the last known position when a current fix fails', async () => {
  NativeModules.requireOptionalNativeModule.mockReturnValue(Location);
  Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted' });
  Location.hasServicesEnabledAsync.mockResolvedValue(true);
  Location.getCurrentPositionAsync.mockRejectedValue(new Error('unavailable'));
  Location.getLastKnownPositionAsync.mockResolvedValue({ coords: { latitude: 14.5995, longitude: 120.9842 } });
  Location.reverseGeocodeAsync.mockRejectedValue(new Error('unavailable'));
  expect(await require('./user-location').requestForegroundLocation()).toEqual({ latitude: 14.5995, longitude: 120.9842 });
});
