import { supabase } from '@/lib/supabase';
import { openDatabaseAsync } from 'expo-sqlite';
import { activeProviderCategoryIds, serviceCategories } from '@/constants/service-categories';
import type {
  PublishedProvider,
  ProviderPhoto,
  ProviderReview,
  ProviderService,
  PublicEmergencyEntry,
} from './types';
import { getProviderAreaFilter } from '../area-filter';
import { getCoordinateBounds, getDistanceKm, type UserCoordinates } from '@/shared/utils/user-location';
import { isNonPetGroomingFalsePositive } from '../search';
export { getProviderAreaFilter } from '../area-filter';

type ListPublishedProvidersParams = {
  categoryId?: string | null;
  area?: string | null;
  pathway?: string | null;
  page?: number;
};

export const PROVIDER_PAGE_SIZE = 60;

export async function listNearbyProviders(origin: UserCoordinates, categoryId?: string): Promise<ApiResult<PublishedProvider[]>> {
  const categoryIds = categoryId
    ? serviceCategories.find(({ id }) => id === categoryId)?.providerCategoryIds ?? []
    : activeProviderCategoryIds;
  const radii = [5, 10, 25, 50, 100, 250, 500];
  for (const radius of radii) {
    const bounds = getCoordinateBounds(origin, radius);
    const { data, error } = await supabase.from('public_providers').select('*').in('category_id', [...categoryIds])
      .gte('latitude', bounds.minLatitude).lte('latitude', bounds.maxLatitude)
      .gte('longitude', bounds.minLongitude).lte('longitude', bounds.maxLongitude)
      .range(0, 9999);
    if (error) return { data: null, error: error.message };
    const nearby = ((data ?? []) as PublishedProvider[]).filter((provider): provider is PublishedProvider & { latitude: number; longitude: number } =>
      !isNonPetGroomingFalsePositive(provider.name, provider.category_id)
      &&
      typeof provider.latitude === 'number' && typeof provider.longitude === 'number'
      && getDistanceKm(origin, { latitude: provider.latitude, longitude: provider.longitude }) <= radius,
    ).sort((a, b) => getDistanceKm(origin, a) - getDistanceKm(origin, b));
    if (nearby.length >= 6 || radius === radii[radii.length - 1]) return { data: nearby, error: null };
  }
  return { data: [], error: null };
}

async function listEmergencyDirectory(key: string, view: string): Promise<ApiResult<PublicEmergencyEntry[]>> {
  try {
    const { data, error } = await supabase.from(view).select('*').order('name', { ascending: true }).range(0, 9999);
    if (!error) {
      const entries = (data ?? []) as PublicEmergencyEntry[];
      try {
        const database = await openDatabaseAsync('pawximity.db');
        await database.execAsync('CREATE TABLE IF NOT EXISTS emergency_directory_cache (directory_key TEXT PRIMARY KEY NOT NULL, entries_json TEXT NOT NULL)');
        await database.runAsync('INSERT OR REPLACE INTO emergency_directory_cache (directory_key, entries_json) VALUES (?, ?)', key, JSON.stringify(entries));
      } catch { /* Directory access still works when local cache writes fail. */ }
      return { data: entries, error: null };
    }
  } catch { /* Fall back to the last successfully loaded directory below. */ }

  try {
    const database = await openDatabaseAsync('pawximity.db');
    await database.execAsync('CREATE TABLE IF NOT EXISTS emergency_directory_cache (directory_key TEXT PRIMARY KEY NOT NULL, entries_json TEXT NOT NULL)');
    const cached = await database.getFirstAsync<{ entries_json: string }>('SELECT entries_json FROM emergency_directory_cache WHERE directory_key = ?', key);
    if (cached) {
      const entries = JSON.parse(cached.entries_json) as PublicEmergencyEntry[];
      return { data: entries.map((entry) => ({ ...entry, is_24_7: false })), error: null, stale: true };
    }
  } catch { /* The caller displays its retry state when no usable cache exists. */ }
  return { data: null, error: 'Offline: no saved emergency directory is available. Check your connection and try again.' };
}

export function listPublicVeterinaryEmergencies(): Promise<ApiResult<PublicEmergencyEntry[]>> {
  return listEmergencyDirectory('veterinary', 'public_emergency_veterinary');
}

export function listPublicRescueWelfareEntries(): Promise<ApiResult<PublicEmergencyEntry[]>> {
  return listEmergencyDirectory('rescue_welfare', 'public_emergency_rescue_welfare');
}

export function listPublicEmergencyEntries(pathway: string): Promise<ApiResult<PublicEmergencyEntry[]>> {
  if (pathway === 'Veterinary Emergency') return listPublicVeterinaryEmergencies();
  if (pathway === 'Rescue & Welfare') return listPublicRescueWelfareEntries();
  return Promise.resolve({ data: [], error: null });
}

type GetPublishedProviderBySlugParams = {
  slug: string;
};

type GetProviderRelatedParams = {
  providerId: string;
};

type ApiResult<T> = {
  data: T | null;
  error: string | null;
  stale?: boolean;
  hasMore?: boolean;
};

function toApiResult<T>(
  data: T | null,
  error: { message: string } | null,
): ApiResult<T> {
  if (error) {
    return { data: null, error: error.message };
  }
  return { data: data ?? null, error: null };
}

export async function listPublishedProviders(
  params: ListPublishedProvidersParams,
): Promise<ApiResult<PublishedProvider[]>> {
  if (params.pathway) {
    return { data: [], error: null };
  }

  const categoryIds = params.categoryId
    ? serviceCategories.find(({ id }) => id === params.categoryId)?.providerCategoryIds
    : activeProviderCategoryIds;
  if (!categoryIds?.length) return { data: [], error: null };

  let query = supabase.from('public_providers').select('*');
  query = query.in('category_id', [...categoryIds]);

  const areaFilter = getProviderAreaFilter(params.area);
  if (areaFilter) query = query.or(areaFilter);

  const page = params.page ?? 0;
  query = query
    .order('name', { ascending: true })
    .order('id', { ascending: true })
    .range(page * PROVIDER_PAGE_SIZE, (page + 1) * PROVIDER_PAGE_SIZE - 1);

  const { data, error } = await query;

  const rows = data as PublishedProvider[] | null;
  return { ...toApiResult<PublishedProvider[]>(rows?.filter((provider) => !isNonPetGroomingFalsePositive(provider.name, provider.category_id)) ?? null, error), hasMore: (rows?.length ?? 0) === PROVIDER_PAGE_SIZE };
}

export async function getPublishedProviderBySlug(
  params: GetPublishedProviderBySlugParams,
): Promise<ApiResult<PublishedProvider>> {
  const { data, error } = await supabase
    .from('public_providers')
    .select('*')
    .eq('slug', params.slug)
    .maybeSingle();

  const provider = data as PublishedProvider | null;
  return toApiResult<PublishedProvider>(provider && !isNonPetGroomingFalsePositive(provider.name, provider.category_id) ? provider : null, error);
}

export async function getProviderServices(
  params: GetProviderRelatedParams,
): Promise<ApiResult<ProviderService[]>> {
  const { data, error } = await supabase
    .from('public_provider_services')
    .select('*')
    .eq('provider_id', params.providerId)
    .order('sort_order', { ascending: true });

  return toApiResult<ProviderService[]>(data as ProviderService[] | null, error);
}

export async function getProviderServicesForProviders(
  providerIds: string[],
): Promise<ApiResult<ProviderService[]>> {
  if (providerIds.length === 0) return { data: [], error: null };

  const { data, error } = await supabase
    .from('public_provider_services')
    .select('*')
    .in('provider_id', providerIds)
    .order('sort_order', { ascending: true });

  return toApiResult<ProviderService[]>(data as ProviderService[] | null, error);
}

export async function getProviderPhotos(
  params: GetProviderRelatedParams,
): Promise<ApiResult<ProviderPhoto[]>> {
  const { data, error } = await supabase
    .from('public_provider_photos')
    .select('*')
    .eq('provider_id', params.providerId)
    .order('sort_order', { ascending: true });

  return toApiResult<ProviderPhoto[]>(data as ProviderPhoto[] | null, error);
}

export async function getProviderReviews(
  params: GetProviderRelatedParams,
): Promise<ApiResult<ProviderReview[]>> {
  const { data, error } = await supabase
    .from('public_provider_reviews')
    .select('*')
    .eq('provider_id', params.providerId)
    .order('created_at', { ascending: false });

  return toApiResult<ProviderReview[]>(data as ProviderReview[] | null, error);
}
