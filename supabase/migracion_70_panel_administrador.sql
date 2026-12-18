-- Migración 70: Panel de administrador para Mariscales (rango web 7).
-- Los mariscales administran cuentas igual que el Administrador Web, salvo:
--   * no pueden borrar ni suspender cuentas aprobadas de Comandante (6) para arriba;
--   * no pueden tocar cuentas de Mariscal o Administrador Web (ni la propia);
--   * no pueden dar a mano rango de Mariscal o Administrador Web.
-- Los logs pasan a verse solo desde el Panel de administrador (Mariscal en adelante).

create or replace function public.puede_administrar() returns boolean
language sql stable security definer set search_path = public as $$
  select public.es_admin() or public.mi_rango() >= 7;
$$;

-- Modificar cuentas (rango web, vínculo, estado)
drop policy if exists admin_modifica on perfiles;
create policy admin_modifica on perfiles for update
  using ((select public.puede_administrar())) with check ((select public.puede_administrar()));

create or replace function public.proteger_cuentas_mariscal() returns trigger
language plpgsql set search_path = public as $$
begin
  if current_user in ('postgres', 'supabase_admin', 'service_role') or public.es_admin() then return new; end if;
  if old.id = auth.uid() and (new.rango, new.rango_manual, new.estado, new.miembro_id)
       is distinct from (old.rango, old.rango_manual, old.estado, old.miembro_id) then
    raise exception 'Tu propia cuenta solo la puede cambiar el Administrador Web.';
  end if;
  if old.rango >= 7 and old.id <> auth.uid() then
    raise exception 'Las cuentas de Mariscal o Administrador Web solo las cambia el Administrador Web.';
  end if;
  if new.rango_manual and new.rango >= 7 and new.rango is distinct from old.rango then
    raise exception 'Solo el Administrador Web puede dar rango de Mariscal o Administrador Web.';
  end if;
  return new;
end $$;
drop trigger if exists zz_proteger_cuentas_mariscal on perfiles;
create trigger zz_proteger_cuentas_mariscal before update on perfiles
  for each row execute function public.proteger_cuentas_mariscal();

-- Borrar cuentas
create or replace function public.borrar_cuenta(p_perfil uuid) returns void
language plpgsql security definer set search_path = public, auth as $$
declare v perfiles;
begin
  if not public.puede_administrar() then raise exception 'No tenés permiso para hacer esto.'; end if;
  if p_perfil = auth.uid() then raise exception 'No podés borrar tu propia cuenta.'; end if;
  select * into v from perfiles where id = p_perfil;
  if not found then raise exception 'La cuenta no existe.'; end if;
  if not public.es_admin() and coalesce(v.estado, 'aprobada') = 'aprobada' and v.rango >= 6 then
    raise exception 'Los mariscales solo pueden borrar cuentas de Capitán para abajo.';
  end if;
  if v.rango >= 8 and (select count(*) from perfiles where rango >= 8 and estado = 'aprobada') <= 1 then
    raise exception 'Tiene que quedar al menos una cuenta con Administrador Web.';
  end if;
  delete from auth.users where id = p_perfil;
end $$;

-- Suspender cuentas
create or replace function public.suspender_cuenta(p_perfil uuid, p_suspender boolean) returns void
language plpgsql security definer set search_path = public as $$
declare v_rango int;
begin
  if not public.puede_administrar() then raise exception 'No tenés permiso para suspender cuentas.'; end if;
  if p_perfil = auth.uid() then raise exception 'No podés suspender tu propia cuenta.'; end if;
  select rango into v_rango from perfiles where id = p_perfil;
  if not found then raise exception 'La cuenta no existe.'; end if;
  if v_rango >= 8 and p_suspender then raise exception 'No se puede suspender a un Administrador Web.'; end if;
  if not public.es_admin() and v_rango >= 6 then
    raise exception 'Los mariscales solo pueden suspender o reactivar cuentas de Capitán para abajo.';
  end if;
  update perfiles set suspendida = p_suspender,
    suspendida_en = case when p_suspender then now() end,
    suspendida_por = case when p_suspender then auth.uid() end
  where id = p_perfil;
end $$;

-- Aprobar cuentas pendientes
do $$
declare v_def text;
begin
  select pg_get_functiondef('public.aprobar_cuenta(uuid,bigint,text,text)'::regprocedure) into v_def;
  if position('if not es_admin() then raise exception' in v_def) = 0 then raise exception 'No se encontró el control de permisos de aprobar_cuenta.'; end if;
  execute replace(v_def, 'if not es_admin() then raise exception', 'if not puede_administrar() then raise exception');
end $$;

-- Logs: solo Mariscal en adelante
drop policy if exists leer on logs;
create policy leer on logs for select using (public.es_admin() or public.mi_rango() >= 7);
