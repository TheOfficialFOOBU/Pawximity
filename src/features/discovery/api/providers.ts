import { supabase } from '@/lib/supabase';
import { activeProviderCategoryIds, serviceCategories } from '@/constants/service-categories';
import type {
  PublishedProvider,
  ProviderPhoto,
  ProviderReview,
  ProviderService,
  PublicEmergencyEntry,
} from './types';
import { getProviderAreaFilter } from '../area-filter';
export { getProviderAreaFilter } from '../area-filter';

type ListPublishedProvidersParams = {
  categoryId?: string | null;
  area?: string | null;
  pathway?: string | null;
  page?: number;
};

export const PROVIDER_PAGE_SIZE = 20;

export async function listPublicVeterinaryEmergencies(): Promise<ApiResult<PublicEmergencyEntry[]>> {
  const { data, error } = await supabase
    .from('public_emergency_veterinary')
    .select('*')
    .order('name', { ascending: true });

  return toApiResult<PublicEmergencyEntry[]>(data as PublicEmergencyEntry[] | null, error);
}

export async function listPublicRescueWelfareEntries(): Promise<ApiResult<PublicEmergencyEntry[]>> {
  const { data, error } = await supabase
    .from('public_emergency_rescue_welfare')
    .select('*')
    .order('name', { ascending: true });

  return toApiResult<PublicEmergencyEntry[]>(data as PublicEmergencyEntry[] | null, error);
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

  return toApiResult<PublishedProvider[]>(data as PublishedProvider[] | null, error);
}

export async function getPublishedProviderBySlug(
  params: GetPublishedProviderBySlugParams,
): Promise<ApiResult<PublishedProvider>> {
  const { data, error } = await supabase
    .from('public_providers')
    .select('*')
    .eq('slug', params.slug)
    .maybeSingle();

  return toApiResult<PublishedProvider>(data as PublishedProvider | null, error);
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
