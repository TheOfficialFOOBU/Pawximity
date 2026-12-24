import { requireOptionalNativeModule } from 'expo-modules-core';
import { Alert } from 'react-native';

export type UserCoordinates = { latitude: number; longitude: number; placeLabel?: string };
export function getCoordinateBounds(origin: UserCoordinates, radiusKm: number) {
  const latitudeDelta = radiusKm / 111;
  const longitudeDelta = radiusKm / (111 * Math.max(0.1, Math.cos(origin.latitude * Math.PI / 180)));
  return { minLatitude: origin.latitude - latitudeDelta, maxLatitude: origin.latitude + latitudeDelta, minLongitude: origin.longitude - longitudeDelta, maxLongitude: origin.longitude + longitudeDelta };
}
type ExpoLocationModule = {
  getForegroundPermissionsAsync(): Promise<{ status: string; canAskAgain?: boolean }>;
  requestForegroundPermissionsAsync(): Promise<{ status: string }>;
  hasServicesEnabledAsync(): Promise<boolean>;
  getCurrentPositionAsync(options: { accuracy: number }): Promise<{ coords: UserCoordinates }>;
  getLastKnownPositionAsync(): Promise<{ coords: UserCoordinates } | null>;
  reverseGeocodeAsync(coordinates: { latitude: number; longitude: number }): Promise<{ district?: string | null; subregion?: string | null; city?: string | null; region?: string | null }[]>;
};
const balancedAccuracy = 3; // expo-location's Balanced value without importing its eager native wrapper.

export async function requestForegroundLocation(): Promise<UserCoordinates | null> {
  try {
    const Location = requireOptionalNativeModule<ExpoLocationModule>('ExpoLocation');
    if (!Location) return null;
    const currentPermission = await Location.getForegroundPermissionsAsync();
    if (currentPermission.status === 'undetermined' && currentPermission.canAskAgain !== false) {
      const shouldRequest = await new Promise<boolean>((resolve) => Alert.alert(
        'Find Care Near You',
        'Pawximity uses your foreground location only while you browse to center the map and show clinic distances. Your coordinates stay on your device.',
        [
          { text: 'Not now', style: 'cancel', onPress: () => resolve(false) },
          { text: 'Allow location', onPress: () => resolve(true) },
        ],
        { cancelable: true, onDismiss: () => resolve(false) },
      ));
      if (!shouldRequest) return null;
    }
    if (currentPermission.status !== 'granted' && currentPermission.canAskAgain === false) return null;
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== 'granted' || !(await Location.hasServicesEnabledAsync())) return null;
    const position = await new Promise<{ coords: UserCoordinates } | null>((resolve) => {
      const timeout = setTimeout(() => resolve(null), 1500);
      void Location.getCurrentPositionAsync({ accuracy: balancedAccuracy }).then((current) => {
        clearTimeout(timeout);
        resolve(current);
      }, () => {
        clearTimeout(timeout);
        resolve(null);
      });
    }) ?? await Location.getLastKnownPositionAsync();
    if (!position) return null;
    const { latitude, longitude } = position.coords;
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
    let placeLabel: string | undefined;
    try {
      const [place] = await Location.reverseGeocodeAsync({ latitude, longitude });
      const city = place?.city ?? place?.subregion ?? place?.region;
      placeLabel = [place?.district, city].filter((value, index, values) => value && values.indexOf(value) === index).join(', ') || undefined;
    } catch { /* Coordinates remain useful when reverse geocoding is unavailable. */ }
    return { latitude, longitude, placeLabel };
  } catch {
    return null;
  }
}

export function getDistanceKm(from: UserCoordinates, to: UserCoordinates) {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const latitudeDelta = radians(to.latitude - from.latitude);
  const longitudeDelta = radians(to.longitude - from.longitude);
  const arc = Math.min(1, Math.sin(latitudeDelta / 2) ** 2
    + Math.cos(radians(from.latitude)) * Math.cos(radians(to.latitude)) * Math.sin(longitudeDelta / 2) ** 2);
  return 6371 * 2 * Math.atan2(Math.sqrt(arc), Math.sqrt(1 - arc));
}

export function formatDistanceKm(distance: number) {
  return `${distance < 10 ? distance.toFixed(1) : Math.round(distance)} km away`;
}
