-- Pawximity Slice 4: Provider Data Foundation
-- This migration establishes the provider system-of-record in Supabase/Postgres.
-- No external provider data is imported. No fake/demo providers are seeded.
-- Provider verification and publication are controlled by trusted server processes only.

-- Enable pgcrypto for gen_random_uuid() used by provider IDs.
create extension if not exists pgcrypto;

--------------------------------------------------------------------------------
-- Provider categories lookup (maps 1:1 to approved taxonomy in
-- src/constants/service-categories.ts). No additional categories are invented.
--------------------------------------------------------------------------------

create table provider_categories (
  id text primary key,
  name text not null,
  display_name text not null,
  created_at timestamptz not null default now()
);

insert into provider_categories (id, name, display_name) values
  ('veterinary', 'veterinary', 'Veterinary'),
  ('grooming', 'grooming', 'Grooming'),
  ('training', 'training', 'Training'),
  ('pet-sitting', 'pet_sitting', 'Pet Sitting'),
  ('pet-boarding', 'pet_boarding', 'Pet Boarding'),
  ('dog-walking', 'dog_walking', 'Dog Walking'),
  ('pet-pharmacy', 'pet_pharmacy', 'Pet Pharmacy'),
  ('memorial-aftercare', 'memorial_aftercare', 'Memorial & Aftercare');

--------------------------------------------------------------------------------
-- Providers system-of-record.
--
-- Public-safe columns are exposed through the public_providers view.
-- Internal/moderation columns (verification_*, publication_status,
-- provenance fields, audit fields) are NOT exposed publicly.
--------------------------------------------------------------------------------

create table providers (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  trade_name text,
  category_id text not null references provider_categories(id),

  address_line text,
  barangay text,
  city_municipality text,
  metro_manila_area text,
  postal_code text,

  latitude double precision,
  longitude double precision,
  location_source text,
  location_accuracy text,
  coordinates_verified_at timestamptz,

  phone text,
  website text,
  external_booking_url text,

  opening_hours jsonb,
  hours_source text,
  hours_verified_at timestamptz,

  verification_status text not null default 'unverified'
    check (verification_status in ('unverified', 'pending', 'verified', 'retired')),
  verification_reference text,
  verified_at timestamptz,
  verified_by uuid,

  publication_status text not null default 'draft'
    check (publication_status in ('draft', 'published', 'retired')),

  discovery_source text,
  external_reference_id text,
  source_url text,
  imported_at timestamptz,
  last_checked_at timestamptz,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid,
  updated_by uuid
);

--------------------------------------------------------------------------------
-- Indexes
--------------------------------------------------------------------------------

create index idx_providers_slug on providers(slug);
create index idx_providers_category on providers(category_id);
create index idx_providers_publication on providers(publication_status);
create index idx_providers_metro_manila_area on providers(metro_manila_area);
create index idx_providers_location on providers(latitude, longitude);

--------------------------------------------------------------------------------
-- Public-safe view: only published providers, only public-safe columns.
-- Internal verification/moderation/provenance/audit fields are excluded.
--------------------------------------------------------------------------------

create view public_providers as
select
  id,
  slug,
  name,
  trade_name,
  category_id,
  address_line,
  barangay,
  city_municipality,
  metro_manila_area,
  postal_code,
  latitude,
  longitude,
  location_source,
  location_accuracy,
  coordinates_verified_at,
  phone,
  website,
  external_booking_url,
  opening_hours,
  hours_source,
  hours_verified_at,
  case when verification_status = 'verified' then 'verified' else 'unverified' end as verification_status,
  created_at
from providers
where publication_status = 'published';

--------------------------------------------------------------------------------
-- Grants and Row Level Security
--------------------------------------------------------------------------------

-- Provider categories: publicly readable.
alter table provider_categories enable row level security;
grant select on provider_categories to anon, authenticated;

create policy "Provider categories are publicly readable"
  on provider_categories for select
  to anon, authenticated
  using (true);

-- Providers: no direct public access to the base table.
alter table providers enable row level security;
-- No INSERT/UPDATE/DELETE policies for anon or authenticated roles.
-- Only trusted server processes (service role) can write.

-- Public view: select-only on published, public-safe rows.
-- PostgreSQL does not support RLS on views. Security is enforced by:
--   (a) the view definition itself — only public-safe columns are selected,
--       and only rows where publication_status = 'published' are exposed;
--   (b) granting SELECT on the view to anon/authenticated while granting
--       no privileges on the underlying providers table.
grant select on public_providers to anon, authenticated;

--------------------------------------------------------------------------------
-- Updated-at triggers
--------------------------------------------------------------------------------

create or replace function update_updated_at_column()
returns trigger as $$
begin
  NEW.updated_at := now();
  return NEW;
end;
$$ language plpgsql;

create trigger update_providers_updated_at
  before update on providers
  for each row
  execute function update_updated_at_column();

create trigger update_provider_categories_updated_at
  before update on provider_categories
  for each row
  execute function update_updated_at_column();

--------------------------------------------------------------------------------
-- Comments documenting intent
--------------------------------------------------------------------------------

comment on table providers is 'Pawximity provider system-of-record. Authoritative source of truth for providers. External sources are candidate discovery only.';
comment on table provider_categories is 'Approved V1 pet-service taxonomy. Maps to src/constants/service-categories.ts.';
comment on view public_providers is 'Public-safe, published-only provider view. Internal moderation, verification, provenance, and audit fields are excluded.';
comment on column providers.latitude is 'Real coordinate only. Never an area centroid, city center, or arbitrary coordinate.';
comment on column providers.longitude is 'Real coordinate only. Never an area centroid, city center, or arbitrary coordinate.';
comment on column providers.verification_status is 'Set only by trusted server/admin processes. Providers cannot self-approve.';
comment on column providers.publication_status is 'Set only by trusted server/admin processes. Public read requires publication_status = published.';
