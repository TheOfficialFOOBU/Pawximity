import { jest, test, expect } from '@jest/globals';
import { Alert } from 'react-native';

jest.mock('expo-location', () => ({
  getForegroundPermissionsAsync: jest.fn(),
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

  Location.getForegroundPermissionsAsync.mockResolvedValue({ status: 'granted', canAskAgain: true });
  Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'denied' });
  expect(await require('./user-location').requestForegroundLocation()).toBeNull();

  Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted' });
  Location.hasServicesEnabledAsync.mockResolvedValue(false);
  expect(await require('./user-location').requestForegroundLocation()).toBeNull();

  Location.requestForegroundPermissionsAsync.mockRejectedValue(new Error('unavailable'));
  expect(await require('./user-location').requestForegroundLocation()).toBeNull();
});

test('shows an in-context rationale before requesting undetermined location permission', async () => {
  NativeModules.requireOptionalNativeModule.mockReturnValue(Location);
  Location.getForegroundPermissionsAsync.mockResolvedValue({ status: 'undetermined', canAskAgain: true });
  Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted' });
  Location.hasServicesEnabledAsync.mockResolvedValue(false);
  const alert = jest.spyOn(Alert, 'alert').mockImplementation((_title, _message, buttons) => buttons?.[1]?.onPress?.());

  expect(await require('./user-location').requestForegroundLocation()).toBeNull();
  expect(alert).toHaveBeenCalledWith(
    'Find Care Near You',
    'Pawximity uses your foreground location only while you browse to center the map and show clinic distances. Your coordinates stay on your device.',
    expect.arrayContaining([expect.objectContaining({ text: 'Not now' }), expect.objectContaining({ text: 'Allow location' })]),
    expect.objectContaining({ cancelable: true }),
  );
  alert.mockRestore();
});

test('does not request location after the user declines the rationale', async () => {
  NativeModules.requireOptionalNativeModule.mockReturnValue(Location);
  Location.getForegroundPermissionsAsync.mockResolvedValue({ status: 'undetermined', canAskAgain: true });
  Location.requestForegroundPermissionsAsync.mockClear();
  const alert = jest.spyOn(Alert, 'alert').mockImplementation((_title, _message, buttons) => buttons?.[0]?.onPress?.());

  expect(await require('./user-location').requestForegroundLocation()).toBeNull();
  expect(Location.requestForegroundPermissionsAsync).not.toHaveBeenCalled();
  alert.mockRestore();
});

test('location returns a local label when reverse geocoding succeeds and coordinates when it fails', async () => {
  NativeModules.requireOptionalNativeModule.mockReturnValue(Location);
  Location.getForegroundPermissionsAsync.mockResolvedValue({ status: 'granted', canAskAgain: true });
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
  Location.getForegroundPermissionsAsync.mockResolvedValue({ status: 'granted', canAskAgain: true });
  Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted' });
  Location.hasServicesEnabledAsync.mockResolvedValue(true);
  Location.getCurrentPositionAsync.mockRejectedValue(new Error('unavailable'));
  Location.getLastKnownPositionAsync.mockResolvedValue({ coords: { latitude: 14.5995, longitude: 120.9842 } });
  Location.reverseGeocodeAsync.mockRejectedValue(new Error('unavailable'));
  expect(await require('./user-location').requestForegroundLocation()).toEqual({ latitude: 14.5995, longitude: 120.9842 });
});
