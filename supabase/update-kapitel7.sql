-- Mathe Ahoi: Schalter «Kapitel 7» je Klasse. Einmal im Supabase SQL Editor ausführen (New query, einfügen, Run).
-- Mehrfaches Ausführen schadet nicht, Spielstände bleiben unverändert.
begin;
alter table public.classes add column if not exists k7_enabled boolean not null default false;
grant update (k7_enabled) on public.classes to authenticated;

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

commit;
notify pgrst, 'reload schema';
