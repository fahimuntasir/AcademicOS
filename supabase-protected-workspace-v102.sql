-- AcademicOS v1.0.2: apply as project owner in the existing Supabase SQL Editor.
-- Back up first. Existing academic records and owner-only permissive policies are preserved.
begin;
create schema if not exists academicos_private;
revoke all on schema academicos_private from public, anon, authenticated;
create table if not exists academicos_private.manage_challenges (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 view_session uuid not null,
 created_at timestamptz not null default clock_timestamp(),
 expires_at timestamptz not null
);
create table if not exists academicos_private.manage_grants (
 session_id uuid primary key,
 user_id uuid not null references auth.users(id) on delete cascade,
 view_session uuid not null,
 expires_at timestamptz not null
);
alter table academicos_private.manage_challenges enable row level security;
alter table academicos_private.manage_grants enable row level security;
revoke all on all tables in schema academicos_private from public, anon, authenticated;
create or replace function academicos_private.can_write()
returns boolean language sql stable security definer set search_path = ''
as $$
 select exists (
  select 1 from academicos_private.manage_grants g
  join auth.sessions s on s.id=g.session_id and s.user_id=g.user_id
  join auth.sessions v on v.id=g.view_session and v.user_id=g.user_id
  where g.user_id=auth.uid() and g.session_id::text=(auth.jwt()->>'session_id')
    and g.expires_at>statement_timestamp()
 );
$$;
revoke all on function academicos_private.can_write() from public, anon, authenticated;
grant execute on function academicos_private.can_write() to authenticated;

create or replace function public.academicos_manage_begin()
returns uuid language plpgsql security definer set search_path = ''
as $$
declare challenge uuid; caller uuid := auth.uid(); sid uuid := (auth.jwt()->>'session_id')::uuid;
begin
 if caller is null or sid is null or not exists(select 1 from auth.sessions s where s.id=sid and s.user_id=caller) then
  raise exception 'Sign in again' using errcode='42501';
 end if;
 delete from academicos_private.manage_challenges where expires_at<=clock_timestamp() or (user_id=caller and view_session=sid);
 delete from academicos_private.manage_grants where expires_at<=clock_timestamp();
 insert into academicos_private.manage_challenges(user_id,view_session,expires_at)
 values(caller,sid,clock_timestamp()+interval '2 minutes') returning id into challenge;
 return challenge;
end;
$$;
create or replace function public.academicos_manage_unlock(challenge_id uuid)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare caller uuid := auth.uid(); sid uuid := (auth.jwt()->>'session_id')::uuid; c academicos_private.manage_challenges%rowtype;
begin
 if caller is null or sid is null then return false; end if;
 select * into c from academicos_private.manage_challenges where id=challenge_id and user_id=caller and expires_at>clock_timestamp() for update;
 if not found or c.view_session=sid then return false; end if;
 if not exists(select 1 from auth.sessions s where s.id=c.view_session and s.user_id=caller) then return false; end if;
 if not exists(select 1 from auth.sessions s where s.id=sid and s.user_id=caller and s.created_at>c.created_at) then return false; end if;
 if not exists(select 1 from jsonb_array_elements(coalesce(auth.jwt()->'amr','[]'::jsonb)) a
   where a->>'method'='password' and case when a->>'timestamp' ~ '^[0-9]+$' then (a->>'timestamp')::numeric >= floor(extract(epoch from c.created_at)) else false end) then return false; end if;
 delete from academicos_private.manage_challenges where id=c.id;
 insert into academicos_private.manage_grants(session_id,user_id,view_session,expires_at)
 values(sid,caller,c.view_session,clock_timestamp()+interval '5 minutes')
 on conflict(session_id) do update set expires_at=excluded.expires_at,view_session=excluded.view_session;
 return true;
end;
$$;
create or replace function public.academicos_manage_touch()
returns boolean language plpgsql security definer set search_path = ''
as $$
begin
 if not academicos_private.can_write() then return false; end if;
 update academicos_private.manage_grants set expires_at=clock_timestamp()+interval '5 minutes'
 where user_id=auth.uid() and session_id::text=(auth.jwt()->>'session_id') and expires_at>clock_timestamp();
 return found;
end;
$$;
create or replace function public.academicos_manage_lock()
returns boolean language plpgsql security definer set search_path = ''
as $$
begin
 delete from academicos_private.manage_grants where user_id=auth.uid() and (session_id::text=(auth.jwt()->>'session_id') or view_session::text=(auth.jwt()->>'session_id'));
 return true;
end;
$$;
revoke all on function public.academicos_manage_begin(),public.academicos_manage_unlock(uuid),public.academicos_manage_touch(),public.academicos_manage_lock() from public, anon, authenticated;
grant execute on function public.academicos_manage_begin(),public.academicos_manage_unlock(uuid),public.academicos_manage_touch(),public.academicos_manage_lock() to authenticated;
alter table public.academic_records enable row level security;
drop policy if exists academicos_manage_insert on public.academic_records;
drop policy if exists academicos_manage_update on public.academic_records;
drop policy if exists academicos_manage_delete on public.academic_records;
create policy academicos_manage_insert on public.academic_records as restrictive for insert to authenticated with check (user_id=(select auth.uid()) and (select academicos_private.can_write()));
create policy academicos_manage_update on public.academic_records as restrictive for update to authenticated using (user_id=(select auth.uid()) and (select academicos_private.can_write())) with check (user_id=(select auth.uid()) and (select academicos_private.can_write()));
create policy academicos_manage_delete on public.academic_records as restrictive for delete to authenticated using (user_id=(select auth.uid()) and (select academicos_private.can_write()));
notify pgrst, 'reload schema';
commit;
