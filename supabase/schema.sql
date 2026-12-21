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

-- Nachrichten zwischen Lehrperson und Schüler/innen
alter table public.classes add column if not exists chat_enabled boolean not null default true;
alter table public.classes add column if not exists slot_enabled boolean not null default false;
alter table public.classes add column if not exists k7_enabled boolean not null default false;
alter table public.students add column if not exists chat_seen timestamptz not null default now();
alter table public.students add column if not exists teacher_seen timestamptz not null default now();
create table if not exists public.messages(
  id bigserial primary key,
  class_id uuid not null references public.classes(id) on delete cascade,
  student_id uuid references public.students(id) on delete cascade,   -- null = an die ganze Klasse
  from_teacher boolean not null,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index if not exists messages_class on public.messages(class_id, id);
create index if not exists messages_student on public.messages(student_id, id);

-- Höchstzahl Profile pro Klasse und Zugangsanfragen, wenn die Klasse voll ist
alter table public.classes add column if not exists max_students int not null default 60;
alter table public.classes drop constraint if exists classes_max_students;
alter table public.classes add constraint classes_max_students check (max_students between 1 and 200);
create table if not exists public.access_requests(
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  name text not null, name_key text not null, pin_hash text not null,
  created_at timestamptz not null default now(),
  teacher_seen timestamptz not null default 'epoch',
  unique(class_id, name_key)
);
alter table public.access_requests add column if not exists kind text not null default 'join';
create table if not exists public.request_msgs(
  id bigserial primary key,
  request_id uuid not null references public.access_requests(id) on delete cascade,
  from_teacher boolean not null,
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now()
);
create index if not exists request_msgs_req on public.request_msgs(request_id, id);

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
alter table public.messages enable row level security;
alter table public.access_requests enable row level security;
alter table public.request_msgs enable row level security;

revoke all on all tables in schema public from anon, authenticated;

grant select, insert, update, delete on public.classes to authenticated;
grant select, insert, update on public.teacher_settings to authenticated;
-- pin_hash ist für Lehrpersonen nicht lesbar
grant select (id, class_id, name, progress, ver, failed_pins, locked_until, created_at, last_seen) on public.students to authenticated;
grant update (pin_hash, progress, ver, failed_pins, lock_level, locked_until) on public.students to authenticated;
grant delete on public.students to authenticated;
grant select, delete on public.chapter_progress to authenticated;
grant select, insert, delete on public.messages to authenticated;
grant usage on sequence public.messages_id_seq to authenticated;
grant update (chat_enabled) on public.classes to authenticated;
grant update (slot_enabled) on public.classes to authenticated;
grant update (k7_enabled) on public.classes to authenticated;
grant update (teacher_seen) on public.students to authenticated;
grant select (chat_seen, teacher_seen) on public.students to authenticated;
grant select (student_id), delete on public.sessions to authenticated;
grant update (max_students) on public.classes to authenticated;
grant select (id, class_id, name, created_at, teacher_seen, kind), update (teacher_seen), delete on public.access_requests to authenticated;
grant select, insert, delete on public.request_msgs to authenticated;
grant usage on sequence public.request_msgs_id_seq to authenticated;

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
drop policy if exists t_messages on public.messages;
create policy t_messages on public.messages for all to authenticated
  using (exists(select 1 from public.classes c where c.id = class_id and c.teacher_id = public.app_uid()))
  with check (from_teacher and exists(select 1 from public.classes c where c.id = class_id and c.teacher_id = public.app_uid()));
drop policy if exists t_sessions on public.sessions;
create policy t_sessions on public.sessions for all to authenticated
  using (exists(select 1 from public.students s join public.classes c on c.id = s.class_id
                where s.id = student_id and c.teacher_id = public.app_uid()));
drop policy if exists t_requests on public.access_requests;
create policy t_requests on public.access_requests for all to authenticated
  using (exists(select 1 from public.classes c where c.id = class_id and c.teacher_id = public.app_uid()));
drop policy if exists t_request_msgs on public.request_msgs;
create policy t_request_msgs on public.request_msgs for all to authenticated
  using (exists(select 1 from public.access_requests r join public.classes c on c.id = r.class_id where r.id = request_id and c.teacher_id = public.app_uid()))
  with check (from_teacher and exists(select 1 from public.access_requests r join public.classes c on c.id = r.class_id where r.id = request_id and c.teacher_id = public.app_uid()));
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
-- Zustand einer Zugangsanfrage für eine volle Klasse (intern)
create or replace function public._request_state(p_class uuid, p_name text, p_pin text, p_iph text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare rq access_requests;
begin
  select * into rq from access_requests where class_id = p_class and name_key = lower(p_name);
  if rq.id is null then return json_build_object('error','class_full'); end if;
  if rq.pin_hash <> crypt(p_pin, rq.pin_hash) then
    insert into code_attempts(ip_hash) values (p_iph);
    return json_build_object('error','name_taken');
  end if;
  return json_build_object('error','pending','msgs',
    (select coalesce(json_agg(json_build_object('t', from_teacher, 'b', body, 'at', created_at) order by id), '[]') from request_msgs where request_id = rq.id));
end $$;

-- Zugang anfragen oder in einer offenen Anfrage schreiben (Klasse voll)
create or replace function public.s_request(p_code text, p_name text, p_pin text, p_msg text default null) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare cls classes; rq access_requests; iph text := _client_ip_hash(); nm text := regexp_replace(trim(coalesce(p_name,'')), '\s+', ' ', 'g');
        b text := left(trim(coalesce(p_msg,'')), 500);
begin
  if (select count(*) from code_attempts where ip_hash = iph and at > now() - interval '15 minutes') >= 10 then
    return json_build_object('error','too_many');
  end if;
  insert into code_attempts(ip_hash) values (iph);
  select * into cls from classes where code = upper(trim(coalesce(p_code,''))) and archived_at is null;
  if cls.id is null then return json_build_object('error','bad_code'); end if;
  if char_length(nm) < 2 or char_length(nm) > 20 or nm !~ '^[[:alnum:] _.\-]+$' then return json_build_object('error','bad_name'); end if;
  if coalesce(p_pin,'') !~ '^[0-9]{4}$' then return json_build_object('error','bad_pin_format'); end if;
  if exists(select 1 from students where class_id = cls.id and name_key = lower(nm)) then return json_build_object('error','name_taken'); end if;
  if (select count(*) from students where class_id = cls.id) < cls.max_students then return json_build_object('error','not_full'); end if;
  select * into rq from access_requests where class_id = cls.id and name_key = lower(nm);
  if rq.id is null then
    if (select count(*) from access_requests where class_id = cls.id) >= 10 then return json_build_object('error','too_many_requests'); end if;
    insert into access_requests(class_id, name, name_key, pin_hash) values (cls.id, nm, lower(nm), crypt(p_pin, gen_salt('bf', 8))) returning * into rq;
  elsif rq.pin_hash <> crypt(p_pin, rq.pin_hash) then return json_build_object('error','name_taken');
  end if;
  if char_length(b) > 0 and (select count(*) from request_msgs where request_id = rq.id and not from_teacher) < 20 then
    insert into request_msgs(request_id, from_teacher, body) values (rq.id, false, b);
  end if;
  return _request_state(cls.id, nm, p_pin, iph);
end $$;

-- Name oder PIN vergessen: Hilfeanfrage an die Lehrperson mit einem neuen Wunsch-PIN
create or replace function public.s_help(p_code text, p_name text, p_pin text, p_msg text default null) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare cls classes; rq access_requests; iph text := _client_ip_hash(); nm text := regexp_replace(trim(coalesce(p_name,'')), '\s+', ' ', 'g');
        b text := left(trim(coalesce(p_msg,'')), 500);
begin
  if (select count(*) from code_attempts where ip_hash = iph and at > now() - interval '15 minutes') >= 10 then
    return json_build_object('error','too_many');
  end if;
  insert into code_attempts(ip_hash) values (iph);
  select * into cls from classes where code = upper(trim(coalesce(p_code,''))) and archived_at is null;
  if cls.id is null then return json_build_object('error','bad_code'); end if;
  if char_length(nm) < 2 or char_length(nm) > 20 or nm !~ '^[[:alnum:] _.\-]+$' then return json_build_object('error','bad_name'); end if;
  if coalesce(p_pin,'') !~ '^[0-9]{4}$' then return json_build_object('error','bad_pin_format'); end if;
  select * into rq from access_requests where class_id = cls.id and name_key = 'help:' || lower(nm);
  if rq.id is null then
    if (select count(*) from access_requests where class_id = cls.id) >= 10 then return json_build_object('error','too_many_requests'); end if;
    insert into access_requests(class_id, name, name_key, pin_hash, kind) values (cls.id, nm, 'help:' || lower(nm), crypt(p_pin, gen_salt('bf', 8)), 'help') returning * into rq;
  elsif rq.pin_hash <> crypt(p_pin, rq.pin_hash) then return json_build_object('error','name_taken');
  end if;
  if char_length(b) > 0 and (select count(*) from request_msgs where request_id = rq.id and not from_teacher) < 20 then
    insert into request_msgs(request_id, from_teacher, body) values (rq.id, false, b);
  end if;
  return json_build_object('error','pending','msgs',
    (select coalesce(json_agg(json_build_object('t', from_teacher, 'b', body, 'at', created_at) order by id), '[]') from request_msgs where request_id = rq.id));
end $$;

create or replace function public.s_login(p_code text, p_name text, p_pin text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare cls classes; st students; iph text := _client_ip_hash(); tok text; nm text := regexp_replace(trim(coalesce(p_name,'')), '\s+', ' ', 'g');
        is_new boolean := false; lockmin int;
begin
  delete from code_attempts where at < now() - interval '1 hour';
  delete from access_requests where created_at < now() - interval '30 days';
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
    if (select count(*) from students where class_id = cls.id) >= cls.max_students then
      return _request_state(cls.id, nm, p_pin, iph);
    end if;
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
  return json_build_object('token', tok, 'name', st.name, 'class', cls.name, 'new', is_new, 'progress', st.progress, 'ver', st.ver, 'slot', cls.slot_enabled, 'k7', cls.k7_enabled);
end $$;

create or replace function public.s_load(p_token text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare sid uuid := _token_student(p_token); st students; cname text; slot boolean; k7 boolean;
begin
  select * into st from students where id = sid;
  select name, slot_enabled, k7_enabled into cname, slot, k7 from classes where id = st.class_id;
  update students set last_seen = now() where id = sid;
  return json_build_object('name', st.name, 'class', cname, 'progress', st.progress, 'ver', st.ver, 'slot', slot, 'k7', k7);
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

-- ---------- Nachrichten (Schüler/innen) ----------
create or replace function public.s_chat(p_token text, p_since bigint default 0, p_mark boolean default false) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare sid uuid := _token_student(p_token); st students; en boolean; r json;
begin
  select * into st from students where id = sid;
  select chat_enabled into en from classes where id = st.class_id;
  if p_mark then update students set chat_seen = now() where id = sid; st.chat_seen := now(); end if;
  select coalesce(json_agg(m order by m.id), '[]') into r from (
    select id, from_teacher, body, created_at as at, (student_id is null) as all_
      from messages where class_id = st.class_id and (student_id = sid or student_id is null) and id > coalesce(p_since,0)
      order by id desc limit 100) m;
  return json_build_object('enabled', en, 'msgs', r,
    'unread', (select count(*) from messages where class_id = st.class_id and (student_id = sid or student_id is null) and from_teacher and created_at > st.chat_seen));
end $$;

create or replace function public.s_chat_send(p_token text, p_body text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare sid uuid := _token_student(p_token); st students; b text := trim(coalesce(p_body,''));
begin
  select * into st from students where id = sid;
  if not (select chat_enabled from classes where id = st.class_id) then return json_build_object('error','disabled'); end if;
  if char_length(b) < 1 or char_length(b) > 500 then return json_build_object('error','length'); end if;
  if (select count(*) from messages where student_id = sid and not from_teacher and created_at > now() - interval '10 minutes') >= 10 then
    return json_build_object('error','too_many'); end if;
  insert into messages(class_id, student_id, from_teacher, body) values (st.class_id, sid, false, b);
  return json_build_object('ok', true);
end $$;

-- ---------- Nachrichten (Lehrperson, mit RLS) ----------
create or replace function public.t_chat_threads(p_class uuid) returns json
language sql stable security invoker set search_path = public as $$
  select coalesce(json_agg(x order by x.last_at desc nulls last, lower(x.name)), '[]') from (
    select s.id, s.name,
      (select max(created_at) from messages m where m.student_id = s.id) as last_at,
      (select count(*) from messages m where m.student_id = s.id and not m.from_teacher and m.created_at > s.teacher_seen) as unread
    from students s where s.class_id = p_class) x
$$;

create or replace function public.t_chat(p_class uuid, p_student uuid default null) returns json
language plpgsql security invoker set search_path = public as $$
declare r json;
begin
  if p_student is not null then update students set teacher_seen = now() where id = p_student and class_id = p_class; end if;
  select coalesce(json_agg(m order by m.id), '[]') into r from (
    select id, from_teacher, body, created_at as at, (student_id is null) as all_ from messages
     where class_id = p_class and ((p_student is null and student_id is null) or student_id = p_student or (p_student is not null and student_id is null))
     order by id desc limit 200) m;
  return r;
end $$;

create or replace function public.t_chat_send(p_class uuid, p_student uuid, p_body text) returns json
language plpgsql security invoker set search_path = public as $$
declare b text := trim(coalesce(p_body,''));
begin
  if char_length(b) < 1 or char_length(b) > 1000 then raise exception 'length'; end if;
  if p_student is not null and not exists(select 1 from students where id = p_student and class_id = p_class) then raise exception 'not_found'; end if;
  insert into messages(class_id, student_id, from_teacher, body) values (p_class, p_student, true, b);
  return json_build_object('ok', true);
end $$;

create or replace function public.t_chat_delete(p_id bigint) returns json
language plpgsql security invoker set search_path = public as $$
begin delete from messages where id = p_id; return json_build_object('ok', found); end $$;

-- Erreichbarkeit + Wartung (wird vom Keep-alive alle 3 Tage aufgerufen)
create or replace function public.ping() returns json
language plpgsql security definer set search_path = public, extensions as $$
declare n int;
begin
  delete from code_attempts where at < now() - interval '1 hour';
  delete from sessions where last_used < now() - interval '12 months';
  delete from messages where created_at < now() - interval '6 months';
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
    select c.id, c.name, c.code, c.archived_at, c.created_at, c.chat_enabled, c.slot_enabled, c.k7_enabled, c.max_students,
      (select count(*) from access_requests r where r.class_id = c.id) as requests,
      (select count(*) from messages m join students s on s.id = m.student_id where m.class_id = c.id and not m.from_teacher and m.created_at > s.teacher_seen) as unread,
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
  elsif p_action in ('chat_on','chat_off') then
    update classes set chat_enabled = (p_action = 'chat_on') where id = p_id returning * into r;
  elsif p_action in ('slot_on','slot_off') then
    update classes set slot_enabled = (p_action = 'slot_on') where id = p_id returning * into r;
  elsif p_action in ('k7_on','k7_off') then
    update classes set k7_enabled = (p_action = 'k7_on') where id = p_id returning * into r;
  elsif p_action = 'max' then
    update classes set max_students = greatest(1, least(200, p_name::int)) where id = p_id returning * into r;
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
      case when s.progress->>'av' ~ '^data:image/png;base64,[A-Za-z0-9+/=]+$' and char_length(s.progress->>'av') < 12000 then s.progress->>'av' end as av,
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
    update students set progress = jsonb_build_object('t', 5, 'eq', coalesce(progress->'eq','{}'::jsonb), 'inv', '{}'::jsonb, 'score', 0), ver = ver + 1 where id = p_id;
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

-- Zugangsanfragen einer Klasse mit Nachrichten
create or replace function public.t_requests(p_class uuid) returns json
language sql stable security invoker set search_path = public as $$
  select coalesce(json_agg(x order by x.created_at), '[]') from (
    select r.id, r.name, r.created_at, r.kind,
      (select count(*) from request_msgs m where m.request_id = r.id and not m.from_teacher and m.created_at > r.teacher_seen) as unread,
      (select coalesce(json_agg(json_build_object('id', m.id, 't', m.from_teacher, 'b', m.body, 'at', m.created_at) order by m.id), '[]') from request_msgs m where m.request_id = r.id) as msgs
    from access_requests r where r.class_id = p_class) x
$$;

create or replace function public.t_request_action(p_id uuid, p_action text, p_body text default null) returns json
language plpgsql security definer set search_path = public as $$
declare rq access_requests; b text := trim(coalesce(p_body,''));
begin
  select r.* into rq from access_requests r join classes c on c.id = r.class_id where r.id = p_id and c.teacher_id = app_uid();
  if rq.id is null then raise exception 'not_found'; end if;
  if p_action = 'reply' then
    if char_length(b) < 1 or char_length(b) > 500 then raise exception 'length'; end if;
    insert into request_msgs(request_id, from_teacher, body) values (rq.id, true, b);
  elsif p_action = 'seen' then
    update access_requests set teacher_seen = now() where id = rq.id;
  elsif p_action = 'assign' then
    -- Hilfeanfrage: der gewählte Schüler bekommt den Wunsch-PIN, Sperre wird aufgehoben
    if rq.kind <> 'help' then raise exception 'action'; end if;
    update students set pin_hash = rq.pin_hash, failed_pins = 0, lock_level = 0, locked_until = null
      where id = b::uuid and class_id = rq.class_id returning name into b;
    if b is null then raise exception 'not_found'; end if;
    insert into request_msgs(request_id, from_teacher, body) values (rq.id, true, 'Dein Piratenname ist «' || b || '». Melde dich mit diesem Namen und deinem neuen PIN an.');
  elsif p_action = 'approve' then
    if rq.kind = 'help' then raise exception 'action'; end if;
    if exists(select 1 from students where class_id = rq.class_id and name_key = rq.name_key) then raise exception 'name_exists'; end if;
    insert into students(class_id, name, name_key, pin_hash) values (rq.class_id, rq.name, rq.name_key, rq.pin_hash);
    delete from access_requests where id = rq.id;
  elsif p_action = 'reject' then
    delete from access_requests where id = rq.id;
  else raise exception 'action'; end if;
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
  public.s_logout(text), public.ping(), public.s_chat(text,bigint,boolean), public.s_chat_send(text,text), public.s_request(text,text,text,text), public.s_help(text,text,text,text) to anon, authenticated;
grant execute on function public.app_uid(), public.t_classes(), public.t_create_class(text), public.t_update_class(uuid,text,text),
  public.t_students(uuid), public.t_student_action(uuid,text,text), public.t_settings(int), public._new_code(), public._hash_pin(text),
  public.t_chat_threads(uuid), public.t_chat(uuid,uuid), public.t_chat_send(uuid,uuid,text), public.t_chat_delete(bigint), public.t_requests(uuid), public.t_request_action(uuid,text,text) to authenticated;
-- interne Funktionen bleiben für anon gesperrt (_token_student, _client_ip_hash, _save_chapters, _hash_pin, _new_code, _request_state)
