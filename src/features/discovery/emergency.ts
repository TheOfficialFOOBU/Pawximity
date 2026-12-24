import { getDistanceKm, type UserCoordinates } from '@/shared/utils/user-location';
import type { PublicEmergencyEntry } from './api/types';

export function getEmergencyUnavailableCopy(pathway: string) {
  return {
    title: `${pathway} directory isn't available yet`,
    description: 'There are no emergency contacts to show in this directory yet.',
  };
}

const metroManilaCities = new Set([
  'manila', 'quezon city', 'makati', 'taguig', 'pasig', 'mandaluyong', 'parañaque', 'paranaque',
  'caloocan', 'las piñas', 'las pinas', 'marikina', 'muntinlupa', 'valenzuela', 'san juan',
  'pasay', 'navotas', 'malabon', 'pateros',
]);

export function getEmergencyEntriesForArea(entries: PublicEmergencyEntry[], area: string, origin: UserCoordinates | null) {
  if (origin) return [...entries].sort((a, b) => emergencyDistance(a, origin) - emergencyDistance(b, origin));
  if (area === 'All Philippines') return entries;
  if (area === 'Metro Manila') return entries.filter((entry) => {
    return [entry.city_municipality, entry.metro_manila_area].some((value) => {
      const city = normalizeCity(value);
      return Boolean(city && (metroManilaCities.has(city) || city === 'metro manila' || city === 'national capital region' || city === 'ncr'));
    });
  });
  const city = area.split(',')[0].trim().toLowerCase();
  return entries.filter((entry) => [entry.city_municipality, entry.metro_manila_area]
    .some((value) => normalizeCity(value) === normalizeCity(city)));
}

function normalizeCity(value: string | null | undefined) {
  return value?.trim().toLowerCase().replace(/\s+city$/, '');
}

function emergencyDistance(entry: PublicEmergencyEntry, origin: UserCoordinates) {
  return typeof entry.latitude === 'number' && typeof entry.longitude === 'number'
    ? getDistanceKm(origin, { latitude: entry.latitude, longitude: entry.longitude }) : Infinity;
}
