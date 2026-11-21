-- Optional cloud backup for local-first user data. Device-local notifications
-- stay on-device; notification IDs are intentionally not synchronized.

create table user_pets (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  species text not null check (species in ('Dog', 'Cat', 'Other')),
  breed text,
  birth_date date,
  age_label text,
  weight_kg numeric,
  care_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);

create table user_pet_reminders (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  pet_id text not null,
  title text not null,
  category text not null check (category in ('Vaccine', 'Deworming', 'Tick & Flea', 'Grooming', 'Checkup')),
  due_date date not null,
  repeat_interval_days integer check (repeat_interval_days is null or repeat_interval_days > 0),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (pet_id, user_id) references user_pets(id, user_id) on delete cascade
);

create table user_saved_providers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  provider_id uuid not null references providers(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, provider_id)
);

create index idx_user_pets_owner on user_pets(user_id);
create index idx_user_pet_reminders_owner_due on user_pet_reminders(user_id, due_date);
create index idx_user_saved_providers_owner on user_saved_providers(user_id);

alter table user_pets enable row level security;
alter table user_pet_reminders enable row level security;
alter table user_saved_providers enable row level security;

create policy "user_pets_owner_all" on user_pets
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "user_pet_reminders_owner_all" on user_pet_reminders
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "user_saved_providers_owner_all" on user_saved_providers
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

revoke all on table user_pets, user_pet_reminders, user_saved_providers from public, anon, authenticated;
grant select, insert, update, delete on table user_pets, user_pet_reminders, user_saved_providers to authenticated;

comment on table user_pets is 'Optional owner-only cloud backup of local pet profiles.';
comment on table user_pet_reminders is 'Optional owner-only cloud backup of local care reminders; device notification IDs are not synchronized.';
comment on table user_saved_providers is 'Optional owner-only cloud backup of saved provider IDs.';
