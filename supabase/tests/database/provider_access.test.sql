begin;

select plan(9);

insert into providers (slug, name, category_id, publication_status)
values
  ('db-access-test-published', 'DB access test published', 'veterinary', 'published'),
  ('db-access-test-draft', 'DB access test draft', 'veterinary', 'draft');

set local role anon;

select is(
  (select count(*) from public_providers where slug like 'db-access-test-%'),
  1::bigint,
  'anonymous public view exposes only published providers'
);

select is(
  (select count(*) from public_providers where slug = 'db-access-test-published'),
  1::bigint,
  'anonymous public view includes the published fixture'
);

select is(
  (select verification_status from public_providers where slug = 'db-access-test-published'),
  'unverified',
  'published community listings remain public with honest trust status'
);

reset role;

select ok(
  not has_table_privilege('anon', table_name, 'SELECT'),
  'anon cannot read base table ' || table_name
)
from unnest(array['providers', 'provider_services', 'provider_photos', 'provider_reviews']) as tables(table_name);

select ok(
  not exists (
    select 1
    from unnest(array[
      'providers', 'provider_categories', 'provider_services', 'provider_photos', 'provider_reviews',
      'public_providers', 'public_provider_services', 'public_provider_photos', 'public_provider_reviews'
    ]) as t(table_name)
    cross join unnest(array['INSERT', 'UPDATE', 'DELETE']) as p(privilege)
    where has_table_privilege(role_name, t.table_name, p.privilege)
  ),
  role_name || ' cannot write base tables or public views'
)
from unnest(array['anon', 'authenticated']) as roles(role_name);

select * from finish();
rollback;
