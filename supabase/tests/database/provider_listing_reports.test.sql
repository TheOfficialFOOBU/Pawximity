begin;

select plan(11);

insert into providers (id, slug, name, category_id, publication_status)
values ('00000000-0000-0000-0000-000000000012', 'report-test-provider', 'Report Test Provider', 'veterinary', 'published');

select ok(has_function_privilege('anon', 'public.report_provider_listing(uuid, text)', 'EXECUTE'), 'anon can report a listing through the RPC');
select ok(has_function_privilege('authenticated', 'public.report_provider_listing(uuid, text)', 'EXECUTE'), 'authenticated users can report a listing through the RPC');
select ok(not has_table_privilege('anon', 'public.provider_listing_reports', 'SELECT'), 'anon cannot read listing reports');
select ok(not has_table_privilege('anon', 'public.provider_listing_reports', 'INSERT'), 'anon cannot insert around the report RPC');

set local role anon;
select is(public.report_provider_listing('00000000-0000-0000-0000-000000000012', 'wrong_phone_number'), true, 'anon can submit a valid listing report');
select throws_ok(
  $$select public.report_provider_listing('00000000-0000-0000-0000-000000000012', 'other')$$,
  'P0001',
  'A valid listing issue is required',
  'unsupported issue types are rejected'
);
select throws_ok(
  $$select public.report_provider_listing('00000000-0000-0000-0000-000000000099', 'permanently_closed')$$,
  'P0001',
  'Published provider not found',
  'unknown listings are rejected'
);
select is(public.report_provider_listing('00000000-0000-0000-0000-000000000012', 'permanently_closed'), true, 'second report is allowed within the hourly limit');
select is(public.report_provider_listing('00000000-0000-0000-0000-000000000012', 'wrong_address_or_pin'), true, 'third report is allowed within the hourly limit');
select throws_ok(
  $$select public.report_provider_listing('00000000-0000-0000-0000-000000000012', 'inappropriate_listing')$$,
  'P0001',
  'Submission limit reached',
  'fourth report is rate limited'
);
reset role;

select is(
  (select jsonb_build_object('provider_slug', provider_slug, 'provider_name', provider_name, 'issue_type', issue_type)
   from provider_listing_reports where issue_type = 'wrong_phone_number'),
  '{"provider_slug":"report-test-provider","provider_name":"Report Test Provider","issue_type":"wrong_phone_number"}'::jsonb,
  'reports retain the published listing snapshot and selected issue'
);

select * from finish();
rollback;
