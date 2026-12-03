create or replace function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_user_id uuid := auth.uid();
begin
  if target_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  delete from public.user_pet_reminders where user_id = target_user_id;
  delete from public.user_pets where user_id = target_user_id;
  delete from public.user_saved_providers where user_id = target_user_id;
  delete from auth.users where id = target_user_id;
end;
$$;

revoke all on function public.delete_own_account() from public, anon;
grant execute on function public.delete_own_account() to authenticated;
