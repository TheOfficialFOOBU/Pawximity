import type { PublishedProvider } from './api/types';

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
