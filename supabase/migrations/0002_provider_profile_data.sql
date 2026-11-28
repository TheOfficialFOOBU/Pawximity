-- Pawximity Slice 7: Provider Profile Data Expansion
--
-- Adds description, services, photos, and reviews to support provider profiles.
-- No provider data is seeded. No client writes are permitted.
-- Public read boundary is maintained through public views only.
--
-- This migration does NOT modify 0001_initial_provider_schema.sql.
-- It extends the provider system-of-record and adds three new public read views.

--------------------------------------------------------------------------------
-- 1. Add description to providers
--------------------------------------------------------------------------------

alter table providers
  add column if not exists description text;

comment on column providers.description is 'Public provider description/about text. Set only by trusted server processes. Exposed through public_providers.';

--------------------------------------------------------------------------------
-- 2. provider_services (child table)
--------------------------------------------------------------------------------

create table provider_services (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references providers(id) on delete cascade,
  name text not null,
  description text,
  price_min numeric(10,2),
  price_max numeric(10,2),
  currency text not null default 'PHP',
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint provider_services_price_range check (
    price_min is null or price_max is null or price_min <= price_max
  )
);

comment on table provider_services is 'Services offered by a provider. Public visibility requires both the service and its provider to be published.';

create index idx_provider_services_provider on provider_services(provider_id);
create index idx_provider_services_published on provider_services(provider_id, is_published, sort_order);

--------------------------------------------------------------------------------
-- 3. provider_photos (child table)
--------------------------------------------------------------------------------

create table provider_photos (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references providers(id) on delete cascade,
  storage_path text not null,
  is_cover boolean not null default false,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table provider_photos is 'Provider gallery photos stored in Supabase Storage. Public visibility requires both the photo and its provider to be published.';

create index idx_provider_photos_provider on provider_photos(provider_id);
create index idx_provider_photos_published on provider_photos(provider_id, is_published, sort_order);

--------------------------------------------------------------------------------
-- 4. provider_reviews (child table)
--------------------------------------------------------------------------------

create table provider_reviews (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references providers(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  rating integer not null check (rating >= 1 and rating <= 5),
  review_text text,
  status text not null default 'pending'
    check (status in ('pending', 'published', 'rejected', 'hidden')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table provider_reviews is 'Provider reviews. Public visibility requires both the review and its provider to be published. Reviewer identity (user_id) is never exposed publicly.';

create index idx_provider_reviews_provider on provider_reviews(provider_id);
create index idx_provider_reviews_published on provider_reviews(provider_id, status, created_at);

--------------------------------------------------------------------------------
-- 5. updated_at triggers (uses existing function from migration 0001)
--------------------------------------------------------------------------------

create trigger update_provider_services_updated_at
  before update on provider_services
  for each row
  execute function update_updated_at_column();

create trigger update_provider_photos_updated_at
  before update on provider_photos
  for each row
  execute function update_updated_at_column();

create trigger update_provider_reviews_updated_at
  before update on provider_reviews
  for each row
  execute function update_updated_at_column();

--------------------------------------------------------------------------------
-- 6. RLS on underlying child tables (no client direct table access)
--------------------------------------------------------------------------------

alter table provider_services enable row level security;
alter table provider_photos enable row level security;
alter table provider_reviews enable row level security;

-- Explicit deny policies for anon/authenticated on underlying tables.
-- Defense in depth: even if a grant is ever added, these policies block access.
create policy "provider_services: no direct client table access"
  on provider_services for select
  to anon, authenticated
  using (false);

create policy "provider_photos: no direct client table access"
  on provider_photos for select
  to anon, authenticated
  using (false);

create policy "provider_reviews: no direct client table access"
  on provider_reviews for select
  to anon, authenticated
  using (false);

-- No INSERT/UPDATE/DELETE policies for anon or authenticated.
-- Only trusted server processes (service role) can write.

--------------------------------------------------------------------------------
-- 7. Public read views (the client-facing read boundary)
--------------------------------------------------------------------------------

-- Services: visible only when both provider and service are published.
create view public_provider_services as
select
  ps.id,
  ps.provider_id,
  ps.name,
  ps.description,
  ps.price_min,
  ps.price_max,
  ps.currency,
  ps.sort_order
from provider_services ps
join providers p on p.id = ps.provider_id
where p.publication_status = 'published'
  and ps.is_published = true;

-- Photos: visible only when both provider and photo are published.
create view public_provider_photos as
select
  pp.id,
  pp.provider_id,
  pp.storage_path,
  pp.is_cover,
  pp.sort_order
from provider_photos pp
join providers p on p.id = pp.provider_id
where p.publication_status = 'published'
  and pp.is_published = true;

-- Reviews: visible only when both provider and review are published.
-- user_id is never exposed.
create view public_provider_reviews as
select
  pr.id,
  pr.provider_id,
  pr.rating,
  pr.review_text,
  pr.created_at
from provider_reviews pr
join providers p on p.id = pr.provider_id
where p.publication_status = 'published'
  and pr.status = 'published';

--------------------------------------------------------------------------------
-- 8. Grants on public views only (never on underlying child tables)
--------------------------------------------------------------------------------

grant select on public_provider_services to anon, authenticated;
grant select on public_provider_photos to anon, authenticated;
grant select on public_provider_reviews to anon, authenticated;

-- No privileges granted on provider_services, provider_photos, or provider_reviews
-- for anon or authenticated. RLS default-deny plus explicit policies above
-- ensure clients cannot read the underlying tables directly.

--------------------------------------------------------------------------------
-- 9. Extend public_providers with description
--------------------------------------------------------------------------------

-- Recreate the existing view to add description, preserving all existing
-- columns and the published-only filter. Grants are re-applied below.

drop view if exists public_providers;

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
  description,
  created_at
from providers
where publication_status = 'published';

grant select on public_providers to anon, authenticated;

comment on view public_providers is 'Public-safe, published-only provider view. Internal moderation, verification, provenance, and audit fields are excluded.';
