-- Emergency pathways stay separate so veterinary care and rescue/welfare are
-- never combined into one directory.

create table emergency_veterinary_directory (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  address_line text,
  barangay text,
  city_municipality text,
  metro_manila_area text,
  phone text,
  website text,
  is_24_7 boolean,
  source_name text,
  source_url text,
  last_checked_at timestamptz,
  publication_status text not null default 'draft'
    check (publication_status in ('draft', 'published', 'retired')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table emergency_rescue_welfare_directory (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  address_line text,
  barangay text,
  city_municipality text,
  metro_manila_area text,
  phone text,
  website text,
  source_name text,
  source_url text,
  last_checked_at timestamptz,
  publication_status text not null default 'draft'
    check (publication_status in ('draft', 'published', 'retired')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_emergency_veterinary_publication on emergency_veterinary_directory(publication_status);
create index idx_emergency_rescue_welfare_publication on emergency_rescue_welfare_directory(publication_status);

alter table emergency_veterinary_directory enable row level security;
alter table emergency_rescue_welfare_directory enable row level security;

create policy "emergency_veterinary_directory: no direct client table access"
  on emergency_veterinary_directory for select to anon, authenticated using (false);
create policy "emergency_rescue_welfare_directory: no direct client table access"
  on emergency_rescue_welfare_directory for select to anon, authenticated using (false);

create trigger update_emergency_veterinary_updated_at
  before update on emergency_veterinary_directory
  for each row execute function update_updated_at_column();
create trigger update_emergency_rescue_welfare_updated_at
  before update on emergency_rescue_welfare_directory
  for each row execute function update_updated_at_column();

create view public_emergency_veterinary as
select id, name, description, address_line, barangay, city_municipality,
       metro_manila_area, phone, website, is_24_7
from emergency_veterinary_directory
where publication_status = 'published';

create view public_emergency_rescue_welfare as
select id, name, description, address_line, barangay, city_municipality,
       metro_manila_area, phone, website
from emergency_rescue_welfare_directory
where publication_status = 'published';

revoke all on table emergency_veterinary_directory, emergency_rescue_welfare_directory from public, anon, authenticated;
revoke all on table public_emergency_veterinary, public_emergency_rescue_welfare from public, anon, authenticated;
grant select on table public_emergency_veterinary, public_emergency_rescue_welfare to anon, authenticated;

comment on table emergency_veterinary_directory is 'Trusted-process curated veterinary emergency contacts. Publish only after source and availability are verified.';
comment on table emergency_rescue_welfare_directory is 'Trusted-process curated animal rescue and welfare contacts. Publish only after source and availability are verified.';
comment on view public_emergency_veterinary is 'Public-safe, published-only veterinary emergency directory.';
comment on view public_emergency_rescue_welfare is 'Public-safe, published-only rescue and welfare directory.';
