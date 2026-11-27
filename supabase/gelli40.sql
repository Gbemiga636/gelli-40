-- GELLI 40 — run this in Supabase SQL Editor
-- Project: https://ptpfmjskashbbluhryps.supabase.co
-- Fix: use extensions.crypt (Supabase keeps pgcrypto in the extensions schema)

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.gelli40_entries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.gelli40_admin (
  id uuid primary key default gen_random_uuid(),
  username text not null unique,
  password_hash text not null,
  updated_at timestamptz not null default now()
);

alter table public.gelli40_entries enable row level security;
alter table public.gelli40_admin enable row level security;

drop policy if exists gelli40_entries_insert_anon on public.gelli40_entries;
create policy gelli40_entries_insert_anon
  on public.gelli40_entries
  for insert
  to anon, authenticated
  with check (
    char_length(trim(name)) > 0
    and char_length(trim(email)) > 0
    and char_length(trim(phone)) > 0
  );

revoke all on public.gelli40_admin from anon, authenticated;
revoke all on public.gelli40_entries from anon, authenticated;
grant insert on public.gelli40_entries to anon, authenticated;
grant select, insert, update, delete on public.gelli40_entries to service_role;
grant select, insert, update, delete on public.gelli40_admin to service_role;

-- Seed / reset admin: username gelli40 / password gellibirthday@
insert into public.gelli40_admin (username, password_hash)
values ('gelli40', extensions.crypt('gellibirthday@', extensions.gen_salt('bf')))
on conflict (username) do update
set password_hash = excluded.password_hash,
    updated_at = now();

create or replace function public.gelli40_admin_login(p_username text, p_password text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  ok boolean;
begin
  select exists (
    select 1
    from public.gelli40_admin a
    where lower(a.username) = lower(trim(p_username))
      and a.password_hash = extensions.crypt(p_password, a.password_hash)
  ) into ok;

  if not ok then
    return jsonb_build_object('ok', false);
  end if;

  return jsonb_build_object('ok', true, 'username', lower(trim(p_username)));
end;
$$;

create or replace function public.gelli40_list_entries(p_username text, p_password text)
returns table (
  id uuid,
  name text,
  email text,
  phone text,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not exists (
    select 1
    from public.gelli40_admin a
    where lower(a.username) = lower(trim(p_username))
      and a.password_hash = extensions.crypt(p_password, a.password_hash)
  ) then
    raise exception 'unauthorized';
  end if;

  return query
  select e.id, e.name, e.email, e.phone, e.created_at
  from public.gelli40_entries e
  order by e.created_at desc;
end;
$$;

create or replace function public.gelli40_change_password(
  p_username text,
  p_old_password text,
  p_new_password text
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if char_length(trim(p_new_password)) < 6 then
    return jsonb_build_object('ok', false, 'error', 'Password must be at least 6 characters');
  end if;

  update public.gelli40_admin a
  set password_hash = extensions.crypt(p_new_password, extensions.gen_salt('bf')),
      updated_at = now()
  where lower(a.username) = lower(trim(p_username))
    and a.password_hash = extensions.crypt(p_old_password, a.password_hash);

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Current password is incorrect');
  end if;

  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function public.gelli40_admin_login(text, text) from public;
revoke all on function public.gelli40_list_entries(text, text) from public;
revoke all on function public.gelli40_change_password(text, text, text) from public;

grant execute on function public.gelli40_admin_login(text, text) to anon, authenticated, service_role;
grant execute on function public.gelli40_list_entries(text, text) to anon, authenticated, service_role;
grant execute on function public.gelli40_change_password(text, text, text) to anon, authenticated, service_role;
