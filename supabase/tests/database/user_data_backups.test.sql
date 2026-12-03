begin;

select plan(37);

insert into auth.users (id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
values
  ('00000000-0000-4000-8000-0000000000a1', 'authenticated', 'authenticated', 'backup-a@example.test', '', now(), now(), now()),
  ('00000000-0000-4000-8000-0000000000b1', 'authenticated', 'authenticated', 'backup-b@example.test', '', now(), now(), now());

insert into providers (id, slug, name, category_id, publication_status)
values
  ('10000000-0000-4000-8000-000000000090', 'backup-test-provider', 'Backup test provider', 'veterinary', 'published'),
  ('10000000-0000-4000-8000-000000000091', 'backup-test-provider-two', 'Backup test provider two', 'grooming', 'published');

insert into user_pets (id, user_id, name, species) values
  ('20000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-0000000000a1', 'A pet', 'Dog'),
  ('20000000-0000-4000-8000-0000000000b1', '00000000-0000-4000-8000-0000000000b1', 'B pet', 'Cat');
insert into user_pet_reminders (id, user_id, pet_id, title, category, due_date) values
  ('30000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-0000000000a1', '20000000-0000-4000-8000-0000000000a1', 'A reminder', 'Vaccine', '2026-12-01'),
  ('30000000-0000-4000-8000-0000000000b1', '00000000-0000-4000-8000-0000000000b1', '20000000-0000-4000-8000-0000000000b1', 'B reminder', 'Checkup', '2026-12-02');
insert into user_saved_providers (id, user_id, provider_id) values
  ('40000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-0000000000a1', '10000000-0000-4000-8000-000000000090'),
  ('40000000-0000-4000-8000-0000000000b1', '00000000-0000-4000-8000-0000000000b1', '10000000-0000-4000-8000-000000000090');

select ok(not has_table_privilege('anon', table_name, 'SELECT'), 'anon cannot read ' || table_name)
from unnest(array['user_pets', 'user_pet_reminders', 'user_saved_providers']) as t(table_name);
select ok(not has_table_privilege('anon', table_name, privilege), 'anon cannot ' || lower(privilege) || ' ' || table_name)
from unnest(array['user_pets', 'user_pet_reminders', 'user_saved_providers']) as t(table_name)
cross join unnest(array['INSERT', 'UPDATE', 'DELETE']) as p(privilege);

set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000a1', true);

select is((select count(*) from user_pets where id = '20000000-0000-4000-8000-0000000000a1'), 1::bigint, 'User A reads own pet');
select is((select count(*) from user_pet_reminders where id = '30000000-0000-4000-8000-0000000000a1'), 1::bigint, 'User A reads own reminder');
select is((select count(*) from user_saved_providers where id = '40000000-0000-4000-8000-0000000000a1'), 1::bigint, 'User A reads own saved provider');

insert into user_pets (id, name, species) values ('20000000-0000-4000-8000-0000000000a2', 'A new pet', 'Other');
select is((select count(*) from user_pets where id = '20000000-0000-4000-8000-0000000000a2' and user_id = auth.uid()), 1::bigint, 'User A inserts an owned pet');
insert into user_pet_reminders (id, pet_id, title, category, due_date) values ('30000000-0000-4000-8000-0000000000a2', '20000000-0000-4000-8000-0000000000a2', 'A new reminder', 'Grooming', '2026-12-03');
select is((select count(*) from user_pet_reminders where id = '30000000-0000-4000-8000-0000000000a2' and user_id = auth.uid()), 1::bigint, 'User A inserts an owned reminder');
insert into user_saved_providers (id, provider_id) values ('40000000-0000-4000-8000-0000000000a2', '10000000-0000-4000-8000-000000000091');
select is((select count(*) from user_saved_providers where id = '40000000-0000-4000-8000-0000000000a2' and user_id = auth.uid()), 1::bigint, 'User A inserts an owned saved provider');

select is((select count(*) from user_pets where id = '20000000-0000-4000-8000-0000000000b1'), 0::bigint, 'User A cannot read User B pet');
select is((select count(*) from user_pet_reminders where id = '30000000-0000-4000-8000-0000000000b1'), 0::bigint, 'User A cannot read User B reminder');
select is((select count(*) from user_saved_providers where id = '40000000-0000-4000-8000-0000000000b1'), 0::bigint, 'User A cannot read User B saved provider');

with changed as (update user_pets set name = 'Changed' where id = '20000000-0000-4000-8000-0000000000b1' returning 1)
select is((select count(*) from changed), 0::bigint, 'User A cannot update User B pet');
with changed as (update user_pet_reminders set title = 'Changed' where id = '30000000-0000-4000-8000-0000000000b1' returning 1)
select is((select count(*) from changed), 0::bigint, 'User A cannot update User B reminder');
with changed as (update user_saved_providers set provider_id = '10000000-0000-4000-8000-000000000090' where id = '40000000-0000-4000-8000-0000000000b1' returning 1)
select is((select count(*) from changed), 0::bigint, 'User A cannot update User B saved provider');

with removed as (delete from user_pets where id = '20000000-0000-4000-8000-0000000000b1' returning 1)
select is((select count(*) from removed), 0::bigint, 'User A cannot delete User B pet');
with removed as (delete from user_pet_reminders where id = '30000000-0000-4000-8000-0000000000b1' returning 1)
select is((select count(*) from removed), 0::bigint, 'User A cannot delete User B reminder');
with removed as (delete from user_saved_providers where id = '40000000-0000-4000-8000-0000000000b1' returning 1)
select is((select count(*) from removed), 0::bigint, 'User A cannot delete User B saved provider');

select ok(has_function_privilege('authenticated', 'public.delete_own_account()', 'EXECUTE'), 'authenticated can execute own-account deletion');
select ok(not has_function_privilege('anon', 'public.delete_own_account()', 'EXECUTE'), 'anon and public cannot execute own-account deletion');
select public.delete_own_account();

reset role;

select is((select count(*) from auth.users where id = '00000000-0000-4000-8000-0000000000a1'), 0::bigint, 'Account deletion removes User A');
select is((select count(*) from auth.users where id = '00000000-0000-4000-8000-0000000000b1'), 1::bigint, 'Account deletion preserves User B');
select is((select count(*) from user_pets where user_id = '00000000-0000-4000-8000-0000000000a1'), 0::bigint, 'Account deletion removes User A pets');
select is((select count(*) from user_pet_reminders where user_id = '00000000-0000-4000-8000-0000000000a1'), 0::bigint, 'Account deletion removes User A reminders');
select is((select count(*) from user_saved_providers where user_id = '00000000-0000-4000-8000-0000000000a1'), 0::bigint, 'Account deletion removes User A saved providers');
select is((select count(*) from user_pets where user_id = '00000000-0000-4000-8000-0000000000b1'), 1::bigint, 'Account deletion preserves User B pets');
select is((select count(*) from user_pet_reminders where user_id = '00000000-0000-4000-8000-0000000000b1'), 1::bigint, 'Account deletion preserves User B reminders');
select is((select count(*) from user_saved_providers where user_id = '00000000-0000-4000-8000-0000000000b1'), 1::bigint, 'Account deletion preserves User B saved providers');

select * from finish();
rollback;
