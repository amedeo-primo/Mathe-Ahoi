-- =====================================================================
-- Pirateninsel: Datenbankschema (PostgreSQL 15+)
-- Einmal im SQL Editor von Supabase ausführen (oder mit psql).
-- Das Skript darf mehrmals laufen: es ersetzt Funktionen und Policies.
--
-- Portabilität: nur Standard-PostgreSQL + pgcrypto. Die Rollen anon und
-- authenticated sowie die JWT-Claims kommen von PostgREST (bei Supabase
-- eingebaut, aber auch selbst betreibbar). Keine Supabase-Sonderfunktionen.
-- =====================================================================

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

do $$ begin
  if not exists (select 1 from pg_roles where rolname='anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname='authenticated') then create role authenticated nologin; end if;
end $$;

-- ---------- Hilfsfunktion: angemeldete Lehrperson (aus dem JWT von PostgREST) ----------
create or replace function public.app_uid() returns uuid
language sql stable as $$
  select nullif(coalesce(
    current_setting('request.jwt.claims', true)::json->>'sub',
    current_setting('request.jwt.claim.sub', true)), '')::uuid
$$;

-- ---------- Tabellen ----------
create table if not exists public.app_config(
  id int primary key default 1 check (id=1),
  ip_salt text not null default encode(extensions.gen_random_bytes(16),'hex')
);
insert into public.app_config(id) values (1) on conflict do nothing;

create table if not exists public.teacher_settings(
  teacher_id uuid primary key,
  purge_months int not null default 6 check (purge_months between 1 and 36)
);

create table if not exists public.classes(
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null,
  name text not null check (char_length(name) between 1 and 60),
  code text unique,                         -- null = Code deaktiviert
  archived_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists classes_teacher on public.classes(teacher_id);

create table if not exists public.students(
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 20),
  name_key text not null,
  pin_hash text not null,
  progress jsonb not null default '{}'::jsonb,
  ver int not null default 0,
  failed_pins int not null default 0,
  lock_level int not null default 0,
  locked_until timestamptz,
  created_at timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  unique(class_id, name_key)
);

-- Fortschritt pro Kapitel: neue Kapitel = neue Zeilen, kein Schemawechsel
create table if not exists public.chapter_progress(
  student_id uuid not null references public.students(id) on delete cascade,
  chapter text not null check (char_length(chapter) between 1 and 20),
  opened boolean not null default false,
  done boolean not null default false,
  n int not null default 0,       -- geschafft
  z int not null default 0,       -- Ziel
  r int not null default 0,       -- richtig
  f int not null default 0,       -- falsch
  updated_at timestamptz not null default now(),
  primary key(student_id, chapter)
);

create table if not exists public.sessions(
  token_hash text primary key,
  student_id uuid not null references public.students(id) on delete cascade,
  created_at timestamptz not null default now(),
  last_used timestamptz not null default now()
);
create index if not exists sessions_student on public.sessions(student_id);

-- Fehlversuche beim Klassencode: nur ein gesalzener Hash der IP, nach 1 Stunde gelöscht
create table if not exists public.code_attempts(
  ip_hash text not null,
  at timestamptz not null default now()
);
create index if not exists code_attempts_ip on public.code_attempts(ip_hash, at);

-- ---------- Rechte: niemand greift direkt zu, ausser Lehrpersonen auf eigene Daten ----------
alter table public.app_config enable row level security;
alter table public.teacher_settings enable row level security;
alter table public.classes enable row level security;
alter table public.students enable row level security;
alter table public.chapter_progress enable row level security;
alter table public.sessions enable row level security;
alter table public.code_attempts enable row level security;

revoke all on all tables in schema public from anon, authenticated;

grant select, insert, update, delete on public.classes to authenticated;
grant select, insert, update on public.teacher_settings to authenticated;
-- pin_hash ist für Lehrpersonen nicht lesbar
grant select (id, class_id, name, progress, ver, failed_pins, locked_until, created_at, last_seen) on public.students to authenticated;
grant update (pin_hash, progress, ver, failed_pins, lock_level, locked_until) on public.students to authenticated;
grant delete on public.students to authenticated;
grant select, delete on public.chapter_progress to authenticated;
grant select (student_id), delete on public.sessions to authenticated;

drop policy if exists t_classes on public.classes;
create policy t_classes on public.classes for all to authenticated
  using (teacher_id = public.app_uid()) with check (teacher_id = public.app_uid());
drop policy if exists t_settings on public.teacher_settings;
create policy t_settings on public.teacher_settings for all to authenticated
  using (teacher_id = public.app_uid()) with check (teacher_id = public.app_uid());
drop policy if exists t_students on public.students;
create policy t_students on public.students for all to authenticated
  using (exists(select 1 from public.classes c where c.id = class_id and c.teacher_id = public.app_uid()));
drop policy if exists t_chapters on public.chapter_progress;
create policy t_chapters on public.chapter_progress for all to authenticated
  using (exists(select 1 from public.students s join public.classes c on c.id = s.class_id
                where s.id = student_id and c.teacher_id = public.app_uid()));
drop policy if exists t_sessions on public.sessions;
create policy t_sessions on public.sessions for all to authenticated
  using (exists(select 1 from public.students s join public.classes c on c.id = s.class_id
                where s.id = student_id and c.teacher_id = public.app_uid()));
-- Für anon gibt es keine Policies: Schülerinnen und Schüler erreichen die Daten nur über
-- die Funktionen s_* unten, die das Sitzungs-Token prüfen.

-- ---------- interne Hilfen ----------
create or replace function public._token_student(p_token text) returns uuid
language plpgsql security definer set search_path = public, extensions as $$
declare sid uuid;
begin
  if p_token is null or char_length(p_token) <> 48 then raise exception 'session' using errcode='P0001'; end if;
  update sessions set last_used = now()
   where token_hash = encode(digest(p_token,'sha256'),'hex') returning student_id into sid;
  if sid is null then raise exception 'session' using errcode='P0001'; end if;
  return sid;
end $$;

create or replace function public._client_ip_hash() returns text
language plpgsql stable security definer set search_path = public, extensions as $$
declare h json; ip text;
begin
  begin h := current_setting('request.headers', true)::json; exception when others then h := null; end;
  ip := coalesce(h->>'cf-connecting-ip', split_part(h->>'x-forwarded-for', ',', 1), h->>'x-real-ip', 'unknown');
  return encode(digest(trim(ip) || (select ip_salt from app_config where id=1), 'sha256'), 'hex');
end $$;

create or replace function public._new_code() returns text
language plpgsql volatile security definer set search_path = public, extensions as $$
declare a text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; c text := ''; b bytea := gen_random_bytes(6);
begin
  for i in 0..5 loop c := c || substr(a, (get_byte(b,i) % length(a)) + 1, 1); end loop;
  return c;
end $$;

create or replace function public._hash_pin(p_pin text) returns text
language sql volatile security definer set search_path = public, extensions as $$
  select crypt(p_pin, gen_salt('bf', 8))
$$;

create or replace function public._save_chapters(p_student uuid, p_chapters jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare ch jsonb;
begin
  if jsonb_typeof(p_chapters) <> 'array' then return; end if;
  for ch in select * from jsonb_array_elements(p_chapters) limit 30 loop
    if (ch->>'id') ~ '^[a-z0-9_]{1,20}$' then
      insert into chapter_progress(student_id, chapter, opened, done, n, z, r, f, updated_at)
      values (p_student, ch->>'id', coalesce((ch->>'open')::boolean,false), coalesce((ch->>'done')::boolean,false),
              least(coalesce((ch->>'n')::int,0),100000), least(coalesce((ch->>'z')::int,0),100000),
              least(coalesce((ch->>'r')::int,0),1000000), least(coalesce((ch->>'f')::int,0),1000000), now())
      on conflict (student_id, chapter) do update set opened=excluded.opened, done=excluded.done, n=excluded.n,
        z=excluded.z, r=excluded.r, f=excluded.f, updated_at=now();
    end if;
  end loop;
end $$;

-- ---------- Schülerinnen und Schüler ----------
create or replace function public.s_login(p_code text, p_name text, p_pin text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare cls classes; st students; iph text := _client_ip_hash(); tok text; nm text := regexp_replace(trim(coalesce(p_name,'')), '\s+', ' ', 'g');
        is_new boolean := false; lockmin int;
begin
  delete from code_attempts where at < now() - interval '1 hour';
  if (select count(*) from code_attempts where ip_hash = iph and at > now() - interval '15 minutes') >= 10 then
    return json_build_object('error','too_many');
  end if;
  select * into cls from classes where code = upper(trim(coalesce(p_code,''))) and archived_at is null;
  if cls.id is null then
    insert into code_attempts(ip_hash) values (iph);
    return json_build_object('error','bad_code');
  end if;
  if char_length(nm) < 2 or char_length(nm) > 20 or nm !~ '^[[:alnum:] _.\-]+$' then return json_build_object('error','bad_name'); end if;
  if coalesce(p_pin,'') !~ '^[0-9]{4}$' then return json_build_object('error','bad_pin_format'); end if;

  select * into st from students where class_id = cls.id and name_key = lower(nm) for update;
  if st.id is null then
    if (select count(*) from students where class_id = cls.id) >= 60 then return json_build_object('error','class_full'); end if;
    insert into students(class_id, name, name_key, pin_hash) values (cls.id, nm, lower(nm), crypt(p_pin, gen_salt('bf', 8)))
      returning * into st;
    is_new := true;
  else
    if st.locked_until is not null and st.locked_until > now() then
      return json_build_object('error','locked','seconds', ceil(extract(epoch from st.locked_until - now())));
    end if;
    if st.pin_hash <> crypt(p_pin, st.pin_hash) then
      if st.failed_pins + 1 >= 5 then
        lockmin := 15 * power(2, least(st.lock_level, 6))::int;
        update students set failed_pins = 0, lock_level = lock_level + 1, locked_until = now() + make_interval(mins => lockmin) where id = st.id;
        return json_build_object('error','locked','seconds', lockmin*60);
      end if;
      update students set failed_pins = failed_pins + 1 where id = st.id;
      return json_build_object('error','bad_pin','left', 5 - (st.failed_pins + 1));
    end if;
    update students set failed_pins = 0, lock_level = 0, locked_until = null where id = st.id;
  end if;

  tok := encode(gen_random_bytes(24), 'hex');
  insert into sessions(token_hash, student_id) values (encode(digest(tok,'sha256'),'hex'), st.id);
  update students set last_seen = now() where id = st.id;
  return json_build_object('token', tok, 'name', st.name, 'class', cls.name, 'new', is_new, 'progress', st.progress, 'ver', st.ver);
end $$;

create or replace function public.s_load(p_token text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare sid uuid := _token_student(p_token); st students; cname text;
begin
  select * into st from students where id = sid;
  select name into cname from classes where id = st.class_id;
  update students set last_seen = now() where id = sid;
  return json_build_object('name', st.name, 'class', cname, 'progress', st.progress, 'ver', st.ver);
end $$;

create or replace function public.s_save(p_token text, p_progress jsonb, p_chapters jsonb, p_ver int) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare sid uuid := _token_student(p_token); st students;
begin
  if jsonb_typeof(p_progress) <> 'object' or octet_length(p_progress::text) > 32768 then return json_build_object('error','too_big'); end if;
  select * into st from students where id = sid for update;
  -- Konflikt: ein anderes Gerät hat inzwischen gespeichert. Es gilt der Stand mit mehr gelösten Aufgaben.
  if st.ver <> coalesce(p_ver, -1)
     and coalesce((st.progress->>'score')::int, 0) > coalesce((p_progress->>'score')::int, 0) then
    return json_build_object('conflict', true, 'progress', st.progress, 'ver', st.ver);
  end if;
  update students set progress = p_progress, ver = ver + 1, last_seen = now() where id = sid returning ver into st.ver;
  perform _save_chapters(sid, p_chapters);
  return json_build_object('ver', st.ver);
end $$;

create or replace function public.s_logout(p_token text) returns json
language plpgsql security definer set search_path = public, extensions as $$
begin
  delete from sessions where token_hash = encode(digest(coalesce(p_token,''),'sha256'),'hex');
  return json_build_object('ok', true);
end $$;

-- Erreichbarkeit + Wartung (wird vom Keep-alive alle 3 Tage aufgerufen)
create or replace function public.ping() returns json
language plpgsql security definer set search_path = public, extensions as $$
declare n int;
begin
  delete from code_attempts where at < now() - interval '1 hour';
  delete from sessions where last_used < now() - interval '12 months';
  with gone as (
    delete from classes c where c.archived_at is not null
      and c.archived_at < now() - make_interval(months => coalesce((select purge_months from teacher_settings t where t.teacher_id = c.teacher_id), 6))
    returning 1) select count(*) into n from gone;
  return json_build_object('ok', true, 'purged_classes', n, 'at', now());
end $$;

-- ---------- Lehrpersonen (laufen mit den Rechten der Lehrperson: RLS gilt) ----------
create or replace function public.t_classes() returns json
language sql stable security invoker set search_path = public as $$
  select coalesce(json_agg(x order by x.archived_at nulls first, x.created_at), '[]') from (
    select c.id, c.name, c.code, c.archived_at, c.created_at,
      (select count(*) from students s where s.class_id = c.id) as students,
      (select max(last_seen) from students s where s.class_id = c.id) as last_seen,
      (select coalesce(sum(cp.r),0) from chapter_progress cp join students s on s.id = cp.student_id where s.class_id = c.id) as r,
      (select coalesce(sum(cp.f),0) from chapter_progress cp join students s on s.id = cp.student_id where s.class_id = c.id) as f,
      case when c.archived_at is null then null else c.archived_at + make_interval(months =>
        coalesce((select purge_months from teacher_settings t where t.teacher_id = c.teacher_id), 6)) end as purge_at
    from classes c where c.teacher_id = app_uid()) x
$$;

create or replace function public.t_create_class(p_name text) returns json
language plpgsql security invoker set search_path = public as $$
declare r classes;
begin
  if app_uid() is null then raise exception 'auth'; end if;
  for i in 1..20 loop
    begin
      insert into classes(teacher_id, name, code) values (app_uid(), trim(p_name), _new_code()) returning * into r;
      return row_to_json(r);
    exception when unique_violation then null; end;
  end loop;
  raise exception 'code';
end $$;

create or replace function public.t_update_class(p_id uuid, p_action text, p_name text default null) returns json
language plpgsql security invoker set search_path = public as $$
declare r classes;
begin
  if p_action = 'rename' then update classes set name = trim(p_name) where id = p_id returning * into r;
  elsif p_action = 'disable_code' then update classes set code = null where id = p_id returning * into r;
  elsif p_action in ('new_code','unarchive') then
    for i in 1..20 loop
      begin
        update classes set code = _new_code(), archived_at = case when p_action='unarchive' then null else archived_at end
          where id = p_id returning * into r;
        exit;
      exception when unique_violation then null; end;
    end loop;
  elsif p_action = 'archive' then
    update classes set archived_at = now(), code = null where id = p_id returning * into r;
    delete from sessions where student_id in (select id from students where class_id = p_id);
  elsif p_action = 'delete' then
    delete from classes where id = p_id returning * into r;
  else raise exception 'action'; end if;
  if r.id is null then raise exception 'not_found'; end if;
  return row_to_json(r);
end $$;

create or replace function public.t_students(p_class uuid) returns json
language sql stable security invoker set search_path = public as $$
  select coalesce(json_agg(x order by lower(x.name)), '[]') from (
    select s.id, s.name, s.last_seen, s.created_at, s.locked_until,
      coalesce((s.progress->>'t')::int, 0) as dublonen,
      coalesce((s.progress->>'score')::int, 0) as score,
      (select coalesce(json_object_agg(cp.chapter, json_build_object('open',cp.opened,'done',cp.done,'n',cp.n,'z',cp.z,'r',cp.r,'f',cp.f)), '{}')
         from chapter_progress cp where cp.student_id = s.id) as chapters
    from students s where s.class_id = p_class) x
$$;

create or replace function public.t_student_action(p_id uuid, p_action text, p_pin text default null) returns json
language plpgsql security invoker set search_path = public, extensions as $$
declare n int;
begin
  if p_action = 'reset_pin' then
    if coalesce(p_pin,'') !~ '^[0-9]{4}$' then raise exception 'pin'; end if;
    update students set pin_hash = _hash_pin(p_pin), failed_pins = 0, lock_level = 0, locked_until = null where id = p_id;
  elsif p_action = 'reset_progress' then
    update students set progress = jsonb_build_object('t', 20, 'eq', coalesce(progress->'eq','{}'::jsonb), 'inv', '{}'::jsonb, 'score', 0), ver = ver + 1 where id = p_id;
    delete from chapter_progress where student_id = p_id;
  elsif p_action = 'unlock' then
    update students set failed_pins = 0, lock_level = 0, locked_until = null where id = p_id;
  elsif p_action = 'delete' then
    delete from students where id = p_id;
  else raise exception 'action'; end if;
  get diagnostics n = row_count;
  if n = 0 and p_action <> 'reset_progress' then raise exception 'not_found'; end if;
  if p_action in ('reset_pin','delete','reset_progress') then delete from sessions where student_id = p_id; end if;
  return json_build_object('ok', true);
end $$;

create or replace function public.t_settings(p_purge_months int default null) returns json
language plpgsql security invoker set search_path = public as $$
declare m int;
begin
  if app_uid() is null then raise exception 'auth'; end if;
  if p_purge_months is not null then
    insert into teacher_settings(teacher_id, purge_months) values (app_uid(), p_purge_months)
      on conflict (teacher_id) do update set purge_months = excluded.purge_months;
  end if;
  select purge_months into m from teacher_settings where teacher_id = app_uid();
  return json_build_object('purge_months', coalesce(m, 6));
end $$;

-- ---------- Ausführungsrechte ----------
revoke all on all functions in schema public from public, anon, authenticated;
grant execute on function public.s_login(text,text,text), public.s_load(text), public.s_save(text,jsonb,jsonb,int),
  public.s_logout(text), public.ping() to anon, authenticated;
grant execute on function public.app_uid(), public.t_classes(), public.t_create_class(text), public.t_update_class(uuid,text,text),
  public.t_students(uuid), public.t_student_action(uuid,text,text), public.t_settings(int), public._new_code(), public._hash_pin(text) to authenticated;
-- interne Funktionen bleiben für anon gesperrt (_token_student, _client_ip_hash, _save_chapters, _hash_pin, _new_code)
