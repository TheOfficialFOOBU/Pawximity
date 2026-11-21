-- Pawximity Slice 8: Development Seed Data (TEST ONLY)
--
-- ⚠️  WARNING: SYNTHETIC TEST DATA — DO NOT RUN AGAINST PRODUCTION ⚠️
--
-- This file contains clearly synthetic development seed records for local
-- testing of the provider discovery flow (Results → Provider Profile → Call/
-- Website/Directions). Every record is unmistakably marked as test data and
-- must never be mistaken for real provider information.
--
-- Run only against a dedicated development Supabase project. These statements
-- insert directly into the providers, provider_services base tables — they are
-- NOT executed through the client API and require direct database access
-- (e.g., Supabase SQL Editor with service role, or Supabase CLI).
--
-- No production photo upload/storage workflow is created here.
-- No authentication, review submission, provider onboarding, or admin tools
-- are created here.

--------------------------------------------------------------------------------
-- Test Provider 1: Dev Test Vet Clinic (veterinary)
--------------------------------------------------------------------------------

insert into providers (
  id, slug, name, trade_name, category_id,
  address_line, barangay, city_municipality, metro_manila_area, postal_code,
  latitude, longitude, location_source, location_accuracy, coordinates_verified_at,
  phone, website, external_booking_url, description,
  verification_status, publication_status,
  created_by, updated_by
) values (
  '11111111-1111-1111-1111-111111111101',
  'dev-test-vet-clinic',
  'DEV TEST Vet Clinic',
  null,
  'veterinary',
  '123 Test Street',
  'Barangay Test',
  'Quezon City',
  'Metro Manila',
  '1100',
  14.6760,
  121.0437,
  'dev-seed',
  'approximate',
  null,
  '+63 900 000 0001',
  'https://dev-test-vet.example.com',
  null,
  'TEST DATA ONLY. This is a development seed record, not a real provider. Do not treat as a business listing.',
  'unverified',
  'published',
  null,
  null
);

--------------------------------------------------------------------------------
-- Test services for Dev Test Vet Clinic
--------------------------------------------------------------------------------

insert into provider_services (
  id, provider_id, name, description, price_min, price_max, currency, is_published, sort_order
) values (
  '22222222-2222-2222-2222-222222222101',
  '11111111-1111-1111-1111-111111111101',
  'General Consultation',
  'TEST DATA — general veterinary consultation service',
  500.00,
  800.00,
  'PHP',
  true,
  1
);

insert into provider_services (
  id, provider_id, name, description, price_min, price_max, currency, is_published, sort_order
) values (
  '22222222-2222-2222-2222-222222222102',
  '11111111-1111-1111-1111-111111111101',
  'Vaccination',
  'TEST DATA — pet vaccination service',
  800.00,
  1500.00,
  'PHP',
  true,
  2
);

--------------------------------------------------------------------------------
-- Test Provider 2: Dev Test Grooming Salon (grooming)
--------------------------------------------------------------------------------

insert into providers (
  id, slug, name, trade_name, category_id,
  address_line, barangay, city_municipality, metro_manila_area, postal_code,
  latitude, longitude, location_source, location_accuracy, coordinates_verified_at,
  phone, website, external_booking_url, description,
  verification_status, publication_status,
  created_by, updated_by
) values (
  '11111111-1111-1111-1111-111111111102',
  'dev-test-grooming-salon',
  'DEV TEST Grooming Salon',
  null,
  'grooming',
  '456 Dev Lane',
  'Barangay Dev',
  'Makati',
  'Metro Manila',
  '1200',
  14.5547,
  121.0244,
  'dev-seed',
  'approximate',
  null,
  '+63 900 000 0002',
  null,
  null,
  'TEST DATA ONLY. This is a development seed record, not a real provider. Do not treat as a business listing.',
  'unverified',
  'published',
  null,
  null
);

--------------------------------------------------------------------------------
-- Test services for Dev Test Grooming Salon
--------------------------------------------------------------------------------

insert into provider_services (
  id, provider_id, name, description, price_min, price_max, currency, is_published, sort_order
) values (
  '22222222-2222-2222-2222-222222222201',
  '11111111-1111-1111-1111-111111111102',
  'Full Groom',
  'TEST DATA — full pet grooming service',
  600.00,
  1000.00,
  'PHP',
  true,
  1
);

insert into provider_services (
  id, provider_id, name, description, price_min, price_max, currency, is_published, sort_order
) values (
  '22222222-2222-2222-2222-222222222202',
  '11111111-1111-1111-1111-111111111102',
  'Nail Trim',
  'TEST DATA — pet nail trimming service',
  200.00,
  300.00,
  'PHP',
  true,
  2
);

--------------------------------------------------------------------------------
-- Notes
--------------------------------------------------------------------------------
--
-- No provider_photos rows are inserted: the current architecture has no
-- storage/upload system, so there is no safe test asset to reference.
--
-- No provider_reviews rows are inserted: reviews require a user_id referencing
-- auth.users, and authentication is not yet implemented.
--
-- Both providers have verification_status = 'unverified' and publication_status
-- = 'published'. They will appear in Results and Provider Profile but will NOT
-- show a Pawximity Verified badge.
--
-- To clean up: delete from provider_services where provider_id in (...);
-- delete from providers where id in (...);
