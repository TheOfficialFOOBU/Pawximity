create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.community_provider_submission_limits (
  submitter_hash text primary key,
  window_started_at timestamptz not null,
  submission_count integer not null
);
alter table private.community_provider_submission_limits enable row level security;
revoke all on private.community_provider_submission_limits from public, anon, authenticated;

create or replace function public.submit_community_provider(
  p_name text,
  p_category_id text,
  p_address text,
  p_city text,
  p_phone text default null,
  p_latitude double precision default null,
  p_longitude double precision default null
) returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
declare
  headers jsonb;
  submitter_key text;
  v_submission_count integer;
begin
  if p_name is null or length(btrim(p_name)) not between 1 and 120 then
    raise exception 'A valid provider name is required';
  end if;
  if p_category_id is null or p_category_id not in ('veterinary', 'grooming', 'pet-pharmacy', 'pet-boarding') then
    raise exception 'A valid provider category is required';
  end if;
  if p_address is null or length(btrim(p_address)) not between 1 and 200
    or p_city is null or length(btrim(p_city)) not between 1 and 120 then
    raise exception 'A valid address and city are required';
  end if;
  if (p_latitude is null) <> (p_longitude is null)
    or (p_latitude is not null and (p_latitude not between -90 and 90 or p_longitude not between -180 and 180)) then
    raise exception 'Coordinates must be a valid latitude and longitude pair';
  end if;
  if nullif(btrim(p_phone), '') is not null and (
    length(btrim(p_phone)) > 24
    or btrim(p_phone) !~ '^[+]?[0-9][0-9 ()-]{5,23}$'
    or length(regexp_replace(p_phone, '[^0-9]', '', 'g')) not between 7 and 15
  ) then
    raise exception 'A valid phone number is required';
  end if;

  headers := coalesce(nullif(current_setting('request.headers', true), '')::jsonb, '{}'::jsonb);
  submitter_key := md5(coalesce(auth.uid()::text, nullif(split_part(headers->>'x-forwarded-for', ',', 1), ''), headers->>'x-real-ip', 'unknown'));
  delete from private.community_provider_submission_limits where window_started_at < now() - interval '1 hour';
  insert into private.community_provider_submission_limits as limits (submitter_hash, window_started_at, submission_count)
  values (submitter_key, now(), 1)
  on conflict (submitter_hash) do update set
    window_started_at = case when limits.window_started_at <= now() - interval '1 hour' then now() else limits.window_started_at end,
    submission_count = case when limits.window_started_at <= now() - interval '1 hour' then 1 else limits.submission_count + 1 end
  returning submission_count into v_submission_count;
  if v_submission_count > 3 then
    raise exception 'Submission limit reached';
  end if;

  insert into public.providers (
    slug, name, category_id, address_line, city_municipality, phone,
    latitude, longitude, location_source, verification_status, publication_status, discovery_source
  ) values (
    lower(regexp_replace(coalesce(nullif(regexp_replace(btrim(p_name), '[^a-zA-Z0-9]+', '-', 'g'), ''), 'provider'), '-+$', ''))
      || '-' || substr(gen_random_uuid()::text, 1, 8),
    btrim(p_name), p_category_id, btrim(p_address), btrim(p_city), nullif(btrim(p_phone), ''),
    p_latitude, p_longitude, case when p_latitude is null then null else 'community' end,
    'unverified', 'draft', 'community'
  );
  return true;
end;
$$;

revoke all on function public.submit_community_provider(text, text, text, text, text, double precision, double precision) from public;
grant execute on function public.submit_community_provider(text, text, text, text, text, double precision, double precision) to anon, authenticated;
