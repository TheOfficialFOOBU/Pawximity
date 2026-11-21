begin;

select plan(10);

insert into emergency_veterinary_directory (name, city_municipality, metro_manila_area, is_24_7, publication_status)
values
  ('DB test veterinary published', 'Quezon City', 'Metro Manila', true, 'published'),
  ('DB test veterinary draft', 'Makati', 'Metro Manila', true, 'draft');
insert into emergency_rescue_welfare_directory (name, city_municipality, metro_manila_area, publication_status)
values
  ('DB test rescue published', 'Manila', 'Metro Manila', 'published'),
  ('DB test rescue draft', 'Pasig', 'Metro Manila', 'draft');

set local role anon;
select is((select count(*) from public_emergency_veterinary where name like 'DB test veterinary%'), 1::bigint, 'anon sees published veterinary entries only');
select is((select count(*) from public_emergency_rescue_welfare where name like 'DB test rescue%'), 1::bigint, 'anon sees published rescue entries only');
reset role;

set local role authenticated;
select is((select count(*) from public_emergency_veterinary where name like 'DB test veterinary%'), 1::bigint, 'authenticated sees published veterinary entries only');
select is((select count(*) from public_emergency_rescue_welfare where name like 'DB test rescue%'), 1::bigint, 'authenticated sees published rescue entries only');
reset role;

select ok(not has_table_privilege(role_name, table_name, 'SELECT'), role_name || ' cannot read ' || table_name)
from unnest(array['anon', 'authenticated']) as r(role_name)
cross join unnest(array['emergency_veterinary_directory', 'emergency_rescue_welfare_directory']) as t(table_name);

select ok(
  not exists (
    select 1
    from unnest(array['emergency_veterinary_directory', 'emergency_rescue_welfare_directory', 'public_emergency_veterinary', 'public_emergency_rescue_welfare']) as t(table_name)
    cross join unnest(array['INSERT', 'UPDATE', 'DELETE']) as p(privilege)
    where has_table_privilege(role_name, t.table_name, p.privilege)
  ),
  role_name || ' cannot write emergency tables or views'
)
from unnest(array['anon', 'authenticated']) as roles(role_name);

select * from finish();
rollback;
