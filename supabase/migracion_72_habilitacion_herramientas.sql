-- v151: Habilitación de herramientas (Panel de administrador).
-- Una fila = esa herramienta está bloqueada: de Comandante para abajo no la pueden usar.
-- Solo Mariscal (7) y Administrador Web (8) pueden bloquear o desbloquear, y ellos siempre las pueden usar.

create table if not exists public.herramientas_bloqueadas (
  id text primary key check (id in ('calendario', 'debrief', 'actividad', 'inactividad', 'bu', 'ascensos', 'nombres', 'anuncios_cmd')),
  bloqueada_por uuid default auth.uid() references public.perfiles(id) on delete set null,
  creado_en timestamptz not null default now()
);

alter table public.herramientas_bloqueadas enable row level security;

drop policy if exists leer on public.herramientas_bloqueadas;
create policy leer on public.herramientas_bloqueadas for select to authenticated using (true);

drop policy if exists admin_bloquea on public.herramientas_bloqueadas;
create policy admin_bloquea on public.herramientas_bloqueadas for insert to authenticated with check ((select puede_administrar()));

drop policy if exists admin_desbloquea on public.herramientas_bloqueadas;
create policy admin_desbloquea on public.herramientas_bloqueadas for delete to authenticated using ((select puede_administrar()));

-- Quedan bloqueadas las dos que estaban con "No usar de momento"
insert into public.herramientas_bloqueadas (id, bloqueada_por) values ('bu', null), ('ascensos', null) on conflict do nothing;

-- Log de cada cambio
create or replace function public.anotar_log_herramientas() returns trigger
language plpgsql security definer set search_path to 'public' as $$
declare v_quien text; v_id text := coalesce(new.id, old.id);
  v_nombre text := case v_id when 'calendario' then 'Calendario' when 'debrief' then 'Herramienta de Debrief'
    when 'actividad' then 'Registrar actividad' when 'inactividad' then 'Informar inactividad' when 'bu' then 'Blackout Unit'
    when 'ascensos' then 'Herramienta de ascensos' when 'nombres' then 'Cambios de nombre' when 'anuncios_cmd' then 'Creador de anuncios' else v_id end;
begin
  select coalesce(nullif(trim(coalesce(m.grado, '') || ' ' || coalesce(m.nombre, '')), ''), p.nombre, '') into v_quien
    from perfiles p left join miembros m on m.id = p.miembro_id where p.id = auth.uid();
  v_quien := coalesce(nullif(v_quien, ''), case when auth.uid() is null then 'Sistema' else 'Cuenta' end);
  insert into logs (perfil, quien, seccion, accion, detalle)
    values (auth.uid(), v_quien, 'Herramientas', case tg_op when 'INSERT' then 'Bloqueó herramienta' else 'Desbloqueó herramienta' end, v_nombre);
  return null;
end $$;

drop trigger if exists anotar_log on public.herramientas_bloqueadas;
create trigger anotar_log after insert or delete on public.herramientas_bloqueadas for each row execute function public.anotar_log_herramientas();

-- Tiempo real: que el menú de todos se actualice al momento
do $$ begin
  alter publication supabase_realtime add table public.herramientas_bloqueadas;
exception when duplicate_object then null; end $$;

-- v152: faltaba darle acceso a las cuentas del panel (las reglas de arriba deciden quién puede qué)
grant select, insert, delete on public.herramientas_bloqueadas to authenticated;
