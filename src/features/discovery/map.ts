import type { PublishedProvider } from './api/types';
import { getDistanceKm, type UserCoordinates } from '@/shared/utils/user-location';

export type MappedProvider = PublishedProvider & { latitude: number; longitude: number };

export function hasValidCoordinates(provider: PublishedProvider): provider is MappedProvider {
  return typeof provider.latitude === 'number'
    && Number.isFinite(provider.latitude)
    && provider.latitude >= -90
    && provider.latitude <= 90
    && typeof provider.longitude === 'number'
    && Number.isFinite(provider.longitude)
    && provider.longitude >= -180
    && provider.longitude <= 180;
}

export function filterMappedProviders(providers: PublishedProvider[]): MappedProvider[] {
  return providers.filter(hasValidCoordinates);
}

export function getProviderBounds(providers: MappedProvider[]): [number, number, number, number] | null {
  if (!providers.length) return null;
  const longitudes = providers.map(({ longitude }) => longitude);
  const latitudes = providers.map(({ latitude }) => latitude);
  return [Math.min(...longitudes), Math.min(...latitudes), Math.max(...longitudes), Math.max(...latitudes)];
}

export function getNearestMappedProviders(providers: PublishedProvider[], origin: UserCoordinates): MappedProvider[] {
  return filterMappedProviders(providers).sort((a, b) => getDistanceKm(origin, a) - getDistanceKm(origin, b));
}

export function getProvidersNearestTo(providers: MappedProvider[], selectedId: string): MappedProvider[] {
  const selected = providers.find(({ id }) => id === selectedId);
  return selected ? [selected, ...providers.filter(({ id }) => id !== selectedId)
    .sort((a, b) => getDistanceKm(selected, a) - getDistanceKm(selected, b))] : providers;
}

export function getMapFallbackReason(mapTilerKey: string | undefined, providers: PublishedProvider[]) {
  if (!mapTilerKey?.trim()) return 'missing-key';
  if (!filterMappedProviders(providers).length) return 'no-mapped-providers';
  return null;
}

export function getResultsForMode(mode: 'list', providers: PublishedProvider[]): PublishedProvider[];
export function getResultsForMode(mode: 'map', providers: PublishedProvider[]): MappedProvider[];
export function getResultsForMode(mode: 'list' | 'map', providers: PublishedProvider[]) {
  return mode === 'map' ? filterMappedProviders(providers) : providers;
}
