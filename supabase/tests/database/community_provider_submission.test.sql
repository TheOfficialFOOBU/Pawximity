begin;

select plan(9);

select ok(has_function_privilege('anon', 'public.submit_community_provider(text, text, text, text, text, double precision, double precision)', 'EXECUTE'), 'anon can submit suggestions through the RPC');
select ok(has_function_privilege('authenticated', 'public.submit_community_provider(text, text, text, text, text, double precision, double precision)', 'EXECUTE'), 'authenticated users can submit suggestions through the RPC');
select ok(not has_table_privilege('anon', 'private.community_provider_submission_limits', 'SELECT'), 'anon cannot read the rate-limit table');

set local role anon;
select is(public.submit_community_provider('DB community suggestion', 'veterinary', '1 Sample Street', 'Quezon City'), true, 'anon can submit a valid suggestion');
select throws_ok(
  $$select public.submit_community_provider('Bad category', 'training', '1 Sample Street', 'Quezon City')$$,
  'P0001',
  'A valid provider category is required',
  'invalid categories are rejected'
);
select is(public.submit_community_provider('DB community suggestion two', 'grooming', '2 Sample Street', 'Quezon City'), true, 'second suggestion is allowed within the hourly limit');
select is(public.submit_community_provider('DB community suggestion three', 'pet-pharmacy', '3 Sample Street', 'Quezon City'), true, 'third suggestion is allowed within the hourly limit');
select throws_ok(
  $$select public.submit_community_provider('DB community suggestion four', 'pet-boarding', '4 Sample Street', 'Quezon City')$$,
  'P0001',
  'Submission limit reached',
  'fourth suggestion is rate limited'
);
reset role;

select is(
  (select jsonb_build_object('discovery_source', discovery_source, 'verification_status', verification_status, 'publication_status', publication_status)
   from providers where name = 'DB community suggestion'),
  '{"discovery_source":"community","verification_status":"unverified","publication_status":"draft"}'::jsonb,
  'suggestions remain unpublished and unverified for moderation'
);

select * from finish();
rollback;
