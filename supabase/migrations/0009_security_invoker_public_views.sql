-- Security-invoker views use the caller's base-table grants and RLS policies.
-- Grant only columns projected by the public views plus columns needed to filter.

alter table providers enable row level security;
alter table provider_services enable row level security;
alter table provider_photos enable row level security;
alter table provider_reviews enable row level security;
alter table emergency_veterinary_directory enable row level security;
alter table emergency_rescue_welfare_directory enable row level security;

create policy "providers: published rows for public views"
  on providers for select to anon, authenticated
  using (publication_status = 'published');

create policy "provider_services: published rows for public views"
  on provider_services for select to anon, authenticated
  using (
    is_published = true
    and exists (
      select 1 from providers p
      where p.id = provider_services.provider_id
        and p.publication_status = 'published'
    )
  );

create policy "provider_photos: published rows for public views"
  on provider_photos for select to anon, authenticated
  using (
    is_published = true
    and exists (
      select 1 from providers p
      where p.id = provider_photos.provider_id
        and p.publication_status = 'published'
    )
  );

create policy "provider_reviews: published rows for public views"
  on provider_reviews for select to anon, authenticated
  using (
    status = 'published'
    and exists (
      select 1 from providers p
      where p.id = provider_reviews.provider_id
        and p.publication_status = 'published'
    )
  );

create policy "emergency_veterinary_directory: published rows for public views"
  on emergency_veterinary_directory for select to anon, authenticated
  using (publication_status = 'published');

create policy "emergency_rescue_welfare_directory: published rows for public views"
  on emergency_rescue_welfare_directory for select to anon, authenticated
  using (publication_status = 'published');

grant select (
  id, slug, name, trade_name, category_id, address_line, barangay,
  city_municipality, metro_manila_area, postal_code, latitude, longitude,
  location_source, location_accuracy, coordinates_verified_at, phone,
  website, external_booking_url, opening_hours, hours_source,
  hours_verified_at, verification_status, description, created_at,
  province_or_region, publication_status
) on providers to anon, authenticated;

grant select (id, provider_id, name, description, price_min, price_max, currency, is_published, sort_order)
  on provider_services to anon, authenticated;
grant select (id, provider_id, storage_path, is_cover, sort_order, is_published)
  on provider_photos to anon, authenticated;
grant select (id, provider_id, rating, review_text, status, created_at)
  on provider_reviews to anon, authenticated;

grant select (
  id, name, description, address_line, barangay, city_municipality,
  metro_manila_area, phone, website, is_24_7, publication_status
) on emergency_veterinary_directory to anon, authenticated;
grant select (
  id, name, description, address_line, barangay, city_municipality,
  metro_manila_area, phone, website, publication_status
) on emergency_rescue_welfare_directory to anon, authenticated;

alter view public.public_providers set (security_invoker = true);
alter view public.public_provider_services set (security_invoker = true);
alter view public.public_provider_photos set (security_invoker = true);
alter view public.public_provider_reviews set (security_invoker = true);
alter view public.public_emergency_veterinary set (security_invoker = true);
alter view public.public_emergency_rescue_welfare set (security_invoker = true);
