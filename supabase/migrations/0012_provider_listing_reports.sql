create table public.provider_listing_reports (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null,
  provider_slug text not null,
  provider_name text not null,
  issue_type text not null check (issue_type in ('permanently_closed', 'wrong_address_or_pin', 'wrong_phone_number', 'inappropriate_listing')),
  created_at timestamptz not null default now()
);
alter table public.provider_listing_reports enable row level security;
revoke all on public.provider_listing_reports from public, anon, authenticated;

create or replace function public.report_provider_listing(p_provider_id uuid, p_issue_type text)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
declare
  headers jsonb;
  submitter_key text;
  v_submission_count integer;
  v_provider_slug text;
  v_provider_name text;
begin
  if p_issue_type not in ('permanently_closed', 'wrong_address_or_pin', 'wrong_phone_number', 'inappropriate_listing') then
    raise exception 'A valid listing issue is required';
  end if;
  select slug, name into v_provider_slug, v_provider_name
  from public.providers where id = p_provider_id and publication_status = 'published';
  if not found then
    raise exception 'Published provider not found';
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

  insert into public.provider_listing_reports (provider_id, provider_slug, provider_name, issue_type)
  values (p_provider_id, v_provider_slug, v_provider_name, p_issue_type);
  return true;
end;
$$;

revoke all on function public.report_provider_listing(uuid, text) from public;
grant execute on function public.report_provider_listing(uuid, text) to anon, authenticated;
