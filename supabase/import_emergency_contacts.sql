-- Reviewed against the listed public sources on 2026-12-02.
-- Re-run safely: fixed IDs make ON CONFLICT DO NOTHING idempotent.
insert into emergency_veterinary_directory (
  id, name, description, address_line, city_municipality, metro_manila_area,
  phone, website, is_24_7, source_name, source_url, last_checked_at,
  publication_status
) values
  (
    '20000000-0000-4000-8000-000000000001',
    'Vets in Practice Animal Hospital — Mandaluyong',
    'Accepts after-hours emergency cases; call to confirm current availability.',
    'No. 63 Maysilo Circle corner Boni Avenue', 'Mandaluyong City', 'Metro Manila',
    '(02) 8531-1581 to 83; (0917) 551-5898', 'https://vetsinpractice.ph/vip-mandaluyong/',
    false, 'Vets in Practice official website', 'https://vetsinpractice.ph/after-hours-emergency-care/',
    '2026-12-02 00:00:00+08', 'published'
  ),
  (
    '20000000-0000-4000-8000-000000000002',
    'Cebu AnimalDoctors'' Hospital — Banilad',
    'Banilad hospital provides emergency care 24 hours daily; call while on the way.',
    'G/F RCDC Building, Gov. M. Cuenco Avenue, Banilad', 'Cebu City', null,
    '0956 308 6855; (032) 425-9197', 'https://www.cadhinc.com/',
    true, 'Cebu AnimalDoctors'' Hospital official website', 'https://www.cadhinc.com/',
    '2026-12-02 00:00:00+08', 'published'
  )
on conflict do nothing;

insert into emergency_rescue_welfare_directory (
  id, name, description, address_line, city_municipality, metro_manila_area,
  phone, website, source_name, source_url, last_checked_at, publication_status
) values
  (
    '20000000-0000-4000-8000-000000000011',
    'Philippine Animal Welfare Society (PAWS)',
    'Animal welfare organization; PAWS Animal Rehabilitation Center visits are by appointment only.',
    'Aurora Boulevard corner Katipunan Avenue, Loyola Heights', 'Quezon City', 'Metro Manila',
    null, 'https://paws.org.ph/', 'PAWS official website', 'https://paws.org.ph/',
    '2026-12-02 00:00:00+08', 'published'
  ),
  (
    '20000000-0000-4000-8000-000000000012',
    'CARA Welfare Philippines',
    'Animal welfare organization; contact CARA before seeking assistance or visiting.',
    '175 Lopez Rizal Street corner Samat Street', 'Mandaluyong City', 'Metro Manila',
    '8532-3340; 8395-2170; 0919-579-0047; 0905-253-0129', 'https://www.caraphil.org/contact-us/',
    'CARA Welfare Philippines official website', 'https://www.caraphil.org/contact-us/',
    '2026-12-02 00:00:00+08', 'published'
  ),
  (
    '20000000-0000-4000-8000-000000000013',
    'Animal Kingdom Foundation (AKF)',
    'Animal rescue and welfare organization; contact before visiting the rescue center.',
    'No. 8 Purante Street, Barangay Cubcub', 'Capas', null,
    '(0939) 914-2403', 'https://www.akfrescues.org/',
    'Animal Kingdom Foundation official website', 'https://www.akfrescues.org/about-us-1',
    '2026-12-02 00:00:00+08', 'published'
  ),
  (
    '20000000-0000-4000-8000-000000000014',
    'Island Rescue Organization (IRO)',
    'Animal rescue and welfare organization; shelter visits are by appointment.',
    null, 'Cebu City', null,
    null, 'https://islandrescuecebu.my.canva.site/home/',
    'Island Rescue Organization official website', 'https://islandrescuecebu.my.canva.site/home/',
    '2026-12-02 00:00:00+08', 'published'
  )
on conflict do nothing;
