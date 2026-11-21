-- LOCAL DEVELOPMENT ONLY: fictional listings for discovery UI development.
-- Names, contacts, services, and prices below are synthetic, not real businesses.
-- Coordinates are approximate city-level demo locations, not verified business addresses.
-- Never run this seed against a production project.

insert into providers (
  id, slug, name, category_id, address_line, barangay, city_municipality,
  metro_manila_area, postal_code, latitude, longitude, location_source,
  location_accuracy, phone, website, external_booking_url, description,
  verification_status, publication_status, discovery_source
) values
  ('10000000-0000-4000-8000-000000000001', 'demo-paws-and-care-qc', 'DEMO Paws & Care Veterinary Clinic', 'veterinary', 'Unit 2, Sample Arcade, Commonwealth Avenue', 'Batasan Hills', 'Quezon City', 'Metro Manila', '1126', 14.6760, 121.0437, 'synthetic-demo', null, '+63 917 000 0101', 'https://example.com/demo-vet-qc', null, 'FICTIONAL LOCAL DEMO LISTING. General consultations and preventive care.', 'unverified', 'published', 'synthetic-demo'),
  ('10000000-0000-4000-8000-000000000002', 'demo-happy-tails-makati', 'DEMO Happy Tails Animal Clinic', 'veterinary', 'Room 4, Sample Building, J.P. Rizal Street', 'Poblacion', 'Makati', 'Metro Manila', '1210', 14.5636, 121.0307, 'synthetic-demo', null, '+63 917 000 0102', 'https://example.com/demo-vet-makati', null, 'FICTIONAL LOCAL DEMO LISTING. Routine wellness visits and vaccinations.', 'unverified', 'published', 'synthetic-demo'),
  ('10000000-0000-4000-8000-000000000003', 'demo-whisker-wash-pasig', 'DEMO Whisker & Wash Grooming', 'grooming', 'Shop 5, Sample Row, Ortigas Avenue Extension', 'San Antonio', 'Pasig', 'Metro Manila', '1600', 14.5764, 121.0851, 'synthetic-demo', null, '+63 917 000 0103', 'https://example.com/demo-groom-pasig', null, 'FICTIONAL LOCAL DEMO LISTING. Bath, brush, and coat care for cats and dogs.', 'unverified', 'published', 'synthetic-demo'),
  ('10000000-0000-4000-8000-000000000004', 'demo-suds-and-paws-manila', 'DEMO Suds & Paws Grooming Studio', 'grooming', 'Unit 8, Sample Plaza, Taft Avenue', 'Malate', 'Manila', 'Metro Manila', '1004', 14.5677, 120.9890, 'synthetic-demo', null, '+63 917 000 0104', 'https://example.com/demo-groom-manila', null, 'FICTIONAL LOCAL DEMO LISTING. Grooming appointments and nail care.', 'unverified', 'published', 'synthetic-demo'),
  ('10000000-0000-4000-8000-000000000005', 'demo-good-dog-school-qc', 'DEMO Good Dog Training School', 'training', 'Lot 3, Sample Compound, Katipunan Avenue', 'Loyola Heights', 'Quezon City', 'Metro Manila', '1108', 14.6407, 121.0748, 'synthetic-demo', null, '+63 917 000 0105', 'https://example.com/demo-training-qc', null, 'FICTIONAL LOCAL DEMO LISTING. Small-group manners classes and one-on-one sessions.', 'unverified', 'published', 'synthetic-demo'),
  ('10000000-0000-4000-8000-000000000006', 'demo-kind-companion-pasig', 'DEMO Kind Companion Pet Sitting', 'pet-sitting', 'Unit 1, Sample Residences, Kapitolyo', 'Kapitolyo', 'Pasig', 'Metro Manila', '1603', 14.5689, 121.0555, 'synthetic-demo', null, '+63 917 000 0106', 'https://example.com/demo-sitting-pasig', null, 'FICTIONAL LOCAL DEMO LISTING. Scheduled in-home visits for pets.', 'unverified', 'published', 'synthetic-demo'),
  ('10000000-0000-4000-8000-000000000007', 'demo-home-from-home-taguiq', 'DEMO Home from Home Pet Boarding', 'pet-boarding', 'Block 2, Sample Village, C5 Road', 'Ususan', 'Taguig', 'Metro Manila', '1639', 14.5209, 121.0509, 'synthetic-demo', null, '+63 917 000 0107', 'https://example.com/demo-boarding-taguig', null, 'FICTIONAL LOCAL DEMO LISTING. Short-stay boarding with supervised play periods.', 'unverified', 'published', 'synthetic-demo'),
  ('10000000-0000-4000-8000-000000000008', 'demo-city-paws-boarding-mandaluyong', 'DEMO City Paws Boarding House', 'pet-boarding', 'Room 6, Sample Center, Shaw Boulevard', 'Addition Hills', 'Mandaluyong', 'Metro Manila', '1550', 14.5794, 121.0359, 'synthetic-demo', null, '+63 917 000 0108', 'https://example.com/demo-boarding-manda', null, 'FICTIONAL LOCAL DEMO LISTING. Overnight care for dogs and cats by reservation.', 'unverified', 'published', 'synthetic-demo'),
  ('10000000-0000-4000-8000-000000000009', 'demo-playful-days-paranaque', 'DEMO Playful Days Pet Daycare', 'pet-sitting', 'Unit 9, Sample Village Center, Sucat Road', 'San Antonio', 'Parañaque', 'Metro Manila', '1700', 14.4793, 121.0198, 'synthetic-demo', null, '+63 917 000 0109', 'https://example.com/demo-daycare-paranaque', null, 'FICTIONAL LOCAL DEMO LISTING. Daytime supervised care and scheduled activities.', 'unverified', 'published', 'synthetic-demo'),
  ('10000000-0000-4000-8000-000000000010', 'demo-neighborhood-walks-makati', 'DEMO Neighborhood Walks', 'dog-walking', 'Unit 3, Sample Lane, Legazpi Village', 'San Lorenzo', 'Makati', 'Metro Manila', '1223', 14.5536, 121.0198, 'synthetic-demo', null, '+63 917 000 0110', 'https://example.com/demo-walks-makati', null, 'FICTIONAL LOCAL DEMO LISTING. Scheduled neighborhood dog walks.', 'unverified', 'published', 'synthetic-demo'),
  ('10000000-0000-4000-8000-000000000011', 'demo-pet-supply-pharmacy-qc', 'DEMO Pet Supply & Pharmacy', 'pet-pharmacy', 'Stall 12, Sample Market, Congressional Avenue', 'Bahay Toro', 'Quezon City', 'Metro Manila', '1106', 14.6582, 121.0228, 'synthetic-demo', null, '+63 917 000 0111', 'https://example.com/demo-pharmacy-qc', null, 'FICTIONAL LOCAL DEMO LISTING. Pet essentials and pharmacy counter; prescription requirements apply.', 'unverified', 'published', 'synthetic-demo'),
  ('10000000-0000-4000-8000-000000000012', 'demo-gentle-goodbyes-pasig', 'DEMO Gentle Goodbyes Aftercare', 'memorial-aftercare', 'Unit 7, Sample Business Park, C. Raymundo Avenue', 'Caniogan', 'Pasig', 'Metro Manila', '1606', 14.5598, 121.0772, 'synthetic-demo', null, '+63 917 000 0112', 'https://example.com/demo-aftercare-pasig', null, 'FICTIONAL LOCAL DEMO LISTING. Memorial keepsakes and aftercare information.', 'unverified', 'published', 'synthetic-demo'),
  ('10000000-0000-4000-8000-000000000013', 'demo-draft-vet-marikina', 'DEMO DRAFT Riverside Animal Care', 'veterinary', 'Unit 1, Sample Corner, Marcos Highway', 'Marikina Heights', 'Marikina', 'Metro Manila', '1810', 14.6408, 121.1127, 'synthetic-demo', null, '+63 917 000 0113', 'https://example.com/demo-draft-vet', null, 'FICTIONAL LOCAL DRAFT. Must not appear in public provider views.', 'unverified', 'draft', 'synthetic-demo');

-- Keep the original Metro Manila fixtures queryable by the nationwide area filter.
update providers set province_or_region = 'Metro Manila'
where discovery_source = 'synthetic-demo' and metro_manila_area = 'Metro Manila';

-- Fictional listings across Luzon, Visayas, and Mindanao for area-filter development.
insert into providers (
  id, slug, name, category_id, address_line, barangay, city_municipality,
  province_or_region, metro_manila_area, postal_code, latitude, longitude,
  location_source, location_accuracy, phone, website, external_booking_url,
  description, verification_status, publication_status, discovery_source
) values
  ('10000000-0000-4000-8000-000000000014', 'demo-bay-clinic-alaminos', 'DEMO Bayview Pet Clinic', 'veterinary', 'Sample Arcade, Quezon Avenue', 'Poblacion', 'Alaminos City', 'Pangasinan', null, null, 16.1560, 119.9810, 'synthetic-demo', null, null, null, null, 'FICTIONAL LOCAL DEMO LISTING. Sample veterinary care in Alaminos City.', 'unverified', 'published', 'synthetic-demo'),
  ('10000000-0000-4000-8000-000000000015', 'demo-paw-trails-alaminos', 'DEMO Paw Trails Grooming', 'grooming', 'Sample Commercial Row, San Jose Drive', 'San Jose', 'Alaminos City', 'Pangasinan', null, null, 16.1572, 119.9831, 'synthetic-demo', null, null, null, null, 'FICTIONAL LOCAL DEMO LISTING. Sample grooming in Alaminos City.', 'unverified', 'published', 'synthetic-demo'),
  ('10000000-0000-4000-8000-000000000016', 'demo-mountain-paws-baguio', 'DEMO Mountain Paws Boarding', 'pet-boarding', 'Sample Lane, Session Road', 'Burnham-Legarda', 'Baguio City', 'Benguet', null, null, 16.4110, 120.5930, 'synthetic-demo', null, null, null, null, 'FICTIONAL LOCAL DEMO LISTING. Sample boarding in Baguio City.', 'unverified', 'published', 'synthetic-demo'),
  ('10000000-0000-4000-8000-000000000017', 'demo-highland-walks-baguio', 'DEMO Highland Pet Walks', 'dog-walking', 'Sample Court, Aurora Hill Road', 'Aurora Hill', 'Baguio City', 'Benguet', null, null, 16.4172, 120.5964, 'synthetic-demo', null, null, null, null, 'FICTIONAL LOCAL DEMO LISTING. Sample dog walking in Baguio City.', 'unverified', 'published', 'synthetic-demo'),
  ('10000000-0000-4000-8000-000000000018', 'demo-island-vet-cebu', 'DEMO Island Care Veterinary', 'veterinary', 'Sample Center, Osmeña Boulevard', 'Sambag I', 'Cebu City', 'Cebu', null, null, 10.3070, 123.8930, 'synthetic-demo', null, null, null, null, 'FICTIONAL LOCAL DEMO LISTING. Sample veterinary care in Cebu City.', 'unverified', 'published', 'synthetic-demo'),
  ('10000000-0000-4000-8000-000000000019', 'demo-whisker-groom-cebu', 'DEMO Whisker Works Grooming', 'grooming', 'Sample Arcade, Archbishop Reyes Avenue', 'Lahug', 'Cebu City', 'Cebu', null, null, 10.3300, 123.9060, 'synthetic-demo', null, null, null, null, 'FICTIONAL LOCAL DEMO LISTING. Sample grooming in Cebu City.', 'unverified', 'published', 'synthetic-demo'),
  ('10000000-0000-4000-8000-000000000020', 'demo-iloilo-pet-sitting', 'DEMO Iloilo Home Pet Care', 'pet-sitting', 'Sample Walk, General Luna Street', 'Molo', 'Iloilo City', 'Iloilo', null, null, 10.6970, 122.5640, 'synthetic-demo', null, null, null, null, 'FICTIONAL LOCAL DEMO LISTING. Sample pet sitting in Iloilo City.', 'unverified', 'published', 'synthetic-demo'),
  ('10000000-0000-4000-8000-000000000021', 'demo-iloilo-pet-pharmacy', 'DEMO Panay Pet Essentials', 'pet-pharmacy', 'Sample Market Row, J.M. Basa Street', 'City Proper', 'Iloilo City', 'Iloilo', null, null, 10.6960, 122.5680, 'synthetic-demo', null, null, null, null, 'FICTIONAL LOCAL DEMO LISTING. Sample pet pharmacy in Iloilo City.', 'unverified', 'published', 'synthetic-demo'),
  ('10000000-0000-4000-8000-000000000022', 'demo-davao-goodbyes', 'DEMO Mindanao Memorial Care', 'memorial-aftercare', 'Sample Business Center, J.P. Laurel Avenue', 'Bajada', 'Davao City', 'Davao del Sur', null, null, 7.0920, 125.6120, 'synthetic-demo', null, null, null, null, 'FICTIONAL LOCAL DEMO LISTING. Sample memorial aftercare in Davao City.', 'unverified', 'published', 'synthetic-demo'),
  ('10000000-0000-4000-8000-000000000023', 'demo-davao-training', 'DEMO Davao Companion Training', 'training', 'Sample Compound, Matina Road', 'Matina', 'Davao City', 'Davao del Sur', null, null, 7.0610, 125.5990, 'synthetic-demo', null, null, null, null, 'FICTIONAL LOCAL DEMO LISTING. Sample training in Davao City.', 'unverified', 'published', 'synthetic-demo');

insert into provider_services (provider_id, name, description, price_min, price_max, is_published, sort_order)
select p.id, s.name, 'FICTIONAL LOCAL DEMO SERVICE. For interface development only.', s.price_min, s.price_max, p.publication_status = 'published', s.sort_order
from (values
  ('10000000-0000-4000-8000-000000000001'::uuid, 'General consultation', 500::numeric, 900::numeric, 1),
  ('10000000-0000-4000-8000-000000000001'::uuid, 'Core vaccination', 700::numeric, 1400::numeric, 2),
  ('10000000-0000-4000-8000-000000000002'::uuid, 'Wellness check', 450::numeric, 800::numeric, 1),
  ('10000000-0000-4000-8000-000000000003'::uuid, 'Bath and brush', 500::numeric, 1100::numeric, 1),
  ('10000000-0000-4000-8000-000000000003'::uuid, 'Nail trim', 180::numeric, 300::numeric, 2),
  ('10000000-0000-4000-8000-000000000004'::uuid, 'Full groom', 650::numeric, 1500::numeric, 1),
  ('10000000-0000-4000-8000-000000000005'::uuid, 'Basic manners class', 1200::numeric, 2000::numeric, 1),
  ('10000000-0000-4000-8000-000000000006'::uuid, 'In-home visit', 400::numeric, 700::numeric, 1),
  ('10000000-0000-4000-8000-000000000007'::uuid, 'Overnight boarding', 900::numeric, 1600::numeric, 1),
  ('10000000-0000-4000-8000-000000000008'::uuid, 'Overnight boarding', 850::numeric, 1500::numeric, 1),
  ('10000000-0000-4000-8000-000000000009'::uuid, 'Daycare day pass', 550::numeric, 950::numeric, 1),
  ('10000000-0000-4000-8000-000000000010'::uuid, '30-minute walk', 250::numeric, 400::numeric, 1),
  ('10000000-0000-4000-8000-000000000011'::uuid, 'Pet essentials consultation', null::numeric, null::numeric, 1),
  ('10000000-0000-4000-8000-000000000012'::uuid, 'Memorial keepsake package', 1200::numeric, 3500::numeric, 1),
  ('10000000-0000-4000-8000-000000000013'::uuid, 'Draft wellness consultation', 500::numeric, 900::numeric, 1),
  ('10000000-0000-4000-8000-000000000014'::uuid, 'Sample wellness consultation', 400::numeric, 700::numeric, 1),
  ('10000000-0000-4000-8000-000000000015'::uuid, 'Sample bath and brush', 300::numeric, 600::numeric, 1),
  ('10000000-0000-4000-8000-000000000016'::uuid, 'Sample overnight care', 700::numeric, 1200::numeric, 1),
  ('10000000-0000-4000-8000-000000000017'::uuid, 'Sample neighborhood walk', 200::numeric, 350::numeric, 1),
  ('10000000-0000-4000-8000-000000000018'::uuid, 'Sample general consultation', 400::numeric, 750::numeric, 1),
  ('10000000-0000-4000-8000-000000000019'::uuid, 'Sample coat care', 300::numeric, 650::numeric, 1),
  ('10000000-0000-4000-8000-000000000020'::uuid, 'Sample in-home visit', 250::numeric, 500::numeric, 1),
  ('10000000-0000-4000-8000-000000000021'::uuid, 'Sample essentials consultation', null::numeric, null::numeric, 1),
  ('10000000-0000-4000-8000-000000000022'::uuid, 'Sample memorial keepsake', 900::numeric, 1800::numeric, 1),
  ('10000000-0000-4000-8000-000000000023'::uuid, 'Sample manners session', 600::numeric, 1000::numeric, 1)
) as s(provider_id, name, price_min, price_max, sort_order)
join providers p on p.id = s.provider_id;

-- Fictional local emergency directory fixtures; draft until real sources and
-- contacts are independently verified. No contact details or availability claimed.
insert into emergency_veterinary_directory (
  name, description, barangay, city_municipality, metro_manila_area,
  publication_status
) values
  ('DEMO Metro Animal Emergency Clinic — Quezon City', 'FICTIONAL LOCAL DEMO. Placeholder for a verified 24/7 veterinary emergency clinic.', 'Diliman', 'Quezon City', 'Metro Manila', 'draft'),
  ('DEMO Metro Animal Emergency Clinic — Makati', 'FICTIONAL LOCAL DEMO. Placeholder for a verified 24/7 veterinary emergency clinic.', 'Bel-Air', 'Makati', 'Metro Manila', 'draft');

insert into emergency_rescue_welfare_directory (
  name, description, barangay, city_municipality, metro_manila_area,
  publication_status
) values
  ('DEMO Animal Rescue & Welfare Hotline — Manila', 'FICTIONAL LOCAL DEMO. Placeholder for a verified animal rescue and welfare contact.', 'Ermita', 'Manila', 'Metro Manila', 'draft'),
  ('DEMO Animal Rescue & Welfare Hotline — Pasig', 'FICTIONAL LOCAL DEMO. Placeholder for a verified animal rescue and welfare contact.', 'San Antonio', 'Pasig', 'Metro Manila', 'draft');
