export type Json =
  | string
  | number
  | boolean
  | null
  | Json[]
  | { [key: string]: Json };

export type PublishedProvider = {
  id: string;
  slug: string;
  name: string;
  trade_name: string | null;
  category_id: string;
  address_line: string | null;
  barangay: string | null;
  city_municipality: string | null;
  province_or_region: string | null;
  metro_manila_area: string | null;
  postal_code: string | null;
  latitude: number | null;
  longitude: number | null;
  location_source: string | null;
  location_accuracy: string | null;
  coordinates_verified_at: string | null;
  phone: string | null;
  website: string | null;
  external_booking_url: string | null;
  opening_hours: Json | null;
  hours_source: string | null;
  hours_verified_at: string | null;
  verification_status: 'verified' | 'unverified';
  description: string | null;
  created_at: string;
};

export type PublicEmergencyEntry = {
  id: string;
  name: string;
  description: string | null;
  address_line: string | null;
  barangay: string | null;
  city_municipality: string | null;
  metro_manila_area: string | null;
  latitude?: number | null;
  longitude?: number | null;
  phone: string | null;
  website: string | null;
  is_24_7?: boolean | null;
};

export type ProviderService = {
  id: string;
  provider_id: string;
  name: string;
  description: string | null;
  price_min: number | null;
  price_max: number | null;
  currency: string;
  sort_order: number;
};

export type ProviderPhoto = {
  id: string;
  provider_id: string;
  storage_path: string;
  is_cover: boolean;
  sort_order: number;
};

export type ProviderReview = {
  id: string;
  provider_id: string;
  rating: number;
  review_text: string | null;
  created_at: string;
};
