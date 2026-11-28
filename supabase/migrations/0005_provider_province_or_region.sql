alter table providers add column province_or_region text;

create index idx_providers_province_or_region on providers(province_or_region);
create index idx_providers_city_municipality on providers(city_municipality);
create index idx_providers_barangay on providers(barangay);

create or replace view public_providers as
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
  created_at,
  province_or_region
from providers
where publication_status = 'published';

grant select on public_providers to anon, authenticated;
