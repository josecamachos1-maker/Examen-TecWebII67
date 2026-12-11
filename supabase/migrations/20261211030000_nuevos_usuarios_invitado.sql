begin;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function private.default_new_auth_user_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce(new.raw_app_meta_data ->> 'role', '') not in ('admin', 'invitado') then
    new.raw_app_meta_data :=
      coalesce(new.raw_app_meta_data, '{}'::jsonb)
      || pg_catalog.jsonb_build_object('role', 'invitado');
  end if;

  return new;
end;
$$;

revoke all on function private.default_new_auth_user_role()
  from public, anon, authenticated;

drop trigger if exists set_default_role_on_auth_user_created on auth.users;
create trigger set_default_role_on_auth_user_created
  before insert on auth.users
  for each row
  execute function private.default_new_auth_user_role();

commit;
