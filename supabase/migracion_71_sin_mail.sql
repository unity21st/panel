-- Migración 71: se elimina por completo el acceso con mail y contraseña. Todas las cuentas entran con Discord.

-- Cuentas nuevas: solo con Discord (aunque el proveedor de mail quedara activo en Supabase, no se crea el perfil)
create or replace function public.crear_perfil() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_primera boolean := not exists (select 1 from perfiles);
begin
  if coalesce(new.raw_app_meta_data->>'provider', '') <> 'discord' then
    raise exception 'Las cuentas del panel se crean solo con Discord.';
  end if;
  insert into perfiles (id, nombre, rango, estado)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->'custom_claims'->>'global_name', ''), nullif(new.raw_user_meta_data->>'full_name', ''), 'Cuenta nueva'),
    case when v_primera then 8 else 0 end,
    case when v_primera then 'aprobada' else 'datos' end
  );
  return new;
end $$;

-- Al guardar el Discord en el perfil se sigue borrando cualquier mail que traiga la sesión
create or replace function public.vincular_discord() returns perfiles
language plpgsql security definer set search_path = public, auth as $$
declare i auth.identities; v perfiles; v_usuario text;
begin
  if auth.uid() is null then raise exception 'No hay sesión iniciada.'; end if;
  select * into i from auth.identities where user_id = auth.uid() and provider = 'discord' order by created_at desc limit 1;
  if not found then raise exception 'Todavía no vinculaste tu Discord.'; end if;
  v_usuario := coalesce(nullif(i.identity_data->>'full_name', ''), split_part(i.identity_data->>'name', '#', 1));
  if exists (select 1 from perfiles where discord_id = i.provider_id and id <> auth.uid()) then
    raise exception 'Ese Discord ya está vinculado a otra cuenta del panel.';
  end if;
  update perfiles set
    discord_id = i.provider_id,
    discord_usuario = v_usuario,
    discord_nombre = nullif(coalesce(i.identity_data->'custom_claims'->>'global_name', ''), ''),
    discord_avatar = nullif(coalesce(i.identity_data->>'avatar_url', i.identity_data->>'picture', ''), ''),
    discord_vinculado_en = coalesce(discord_vinculado_en, now()),
    decl_discord = coalesce(v_usuario, decl_discord)
  where id = auth.uid() returning * into v;
  delete from auth.identities where user_id = auth.uid() and provider = 'email';
  update auth.users set email = null, encrypted_password = null, email_confirmed_at = null where id = auth.uid();
  return v;
end $$;

-- La columna de mail de los perfiles ya no se usa (estaba vacía en todas las cuentas)
alter table perfiles drop column email;

-- Las dos cuentas creadas originalmente con mail quedan marcadas solo con Discord
update auth.users
   set raw_app_meta_data = raw_app_meta_data || '{"provider": "discord", "providers": ["discord"]}'::jsonb
 where raw_app_meta_data->'providers' ? 'email';
