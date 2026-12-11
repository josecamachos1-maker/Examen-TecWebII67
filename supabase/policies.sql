-- Políticas de acceso para las tablas existentes. No modifica ni elimina filas.
alter table public.generos enable row level security;
alter table public.peliculas enable row level security;

revoke all on table public.generos from public, anon, authenticated;
revoke all on table public.peliculas from public, anon, authenticated;
grant usage on schema public to authenticated;
grant select on table public.generos to authenticated;
grant select, insert, update, delete on table public.peliculas to authenticated;

-- Los invitados y administradores pueden leer los géneros.
drop policy if exists "generos_read_app_roles" on public.generos;
drop policy if exists "generos_read_role_guard" on public.generos;
create policy "generos_read_app_roles"
  on public.generos
  for select
  to authenticated
  using (
    coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '')
      in ('admin', 'invitado')
  );
create policy "generos_read_role_guard"
  on public.generos
  as restrictive
  for select
  to authenticated
  using (
    coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '')
      in ('admin', 'invitado')
  );

-- Los dos roles leen películas; solo el administrador puede escribirlas.
drop policy if exists "peliculas_read_app_roles" on public.peliculas;
drop policy if exists "peliculas_read_role_guard" on public.peliculas;
drop policy if exists "peliculas_insert_admin" on public.peliculas;
drop policy if exists "peliculas_insert_admin_guard" on public.peliculas;
drop policy if exists "peliculas_update_admin" on public.peliculas;
drop policy if exists "peliculas_update_admin_guard" on public.peliculas;
drop policy if exists "peliculas_delete_admin" on public.peliculas;
drop policy if exists "peliculas_delete_admin_guard" on public.peliculas;

create policy "peliculas_read_app_roles"
  on public.peliculas
  for select
  to authenticated
  using (
    coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '')
      in ('admin', 'invitado')
  );
create policy "peliculas_read_role_guard"
  on public.peliculas
  as restrictive
  for select
  to authenticated
  using (
    coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '')
      in ('admin', 'invitado')
  );

create policy "peliculas_insert_admin"
  on public.peliculas
  for insert
  to authenticated
  with check (
    coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
  );
create policy "peliculas_insert_admin_guard"
  on public.peliculas
  as restrictive
  for insert
  to authenticated
  with check (
    coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
  );

create policy "peliculas_update_admin"
  on public.peliculas
  for update
  to authenticated
  using (
    coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
  )
  with check (
    coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
  );
create policy "peliculas_update_admin_guard"
  on public.peliculas
  as restrictive
  for update
  to authenticated
  using (
    coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
  )
  with check (
    coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
  );

create policy "peliculas_delete_admin"
  on public.peliculas
  for delete
  to authenticated
  using (
    coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
  );
create policy "peliculas_delete_admin_guard"
  on public.peliculas
  as restrictive
  for delete
  to authenticated
  using (
    coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
  );
