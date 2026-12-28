-- ============================================================
-- Lumen & Co: admin, team and client areas (sprint 3)
--
--   * who sees what: money, contracts and the website are for owners and
--     admins; the team works on deliverables, leads and clients; a client
--     contact sees only their own company, once given portal access
--   * deliverables: numbered versions, comments, and an approval by an owner
--     or admin before a client can see anything
--   * Lumen chat: one team channel and one channel per client
-- ============================================================

-- ------------------------------------------------------------
-- 1. Profiles: people may edit their name, never their email or role.
--    Portal access is matched on that email.
-- ------------------------------------------------------------
revoke update on public.profiles from authenticated;
grant update (full_name, avatar_url, phone) on public.profiles to authenticated;

-- ------------------------------------------------------------
-- 2. Client portal access
-- ------------------------------------------------------------
alter table public.client_contacts
  add column portal_access boolean not null default false,
  add column login_code_sent_at timestamptz not null default 'epoch';

-- A contact and the account with the same email are the same person. The
-- profile's email comes from Supabase Auth, which has checked it.
create or replace function private.link_contact_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.profile_id := (
    select p.id from public.profiles p where lower(p.email::text) = lower(new.email::text));
  return new;
end;
$$;
create trigger client_contacts_link_profile
  before insert or update on public.client_contacts
  for each row execute function private.link_contact_profile();

create or replace function private.link_profile_contacts()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.client_contacts c set profile_id = new.id
  where lower(c.email::text) = lower(new.email::text);
  return null;
end;
$$;
create trigger profiles_link_contacts
  after insert on public.profiles
  for each row execute function private.link_profile_contacts();

-- Link the contacts of anyone who already has an account.
update public.client_contacts set updated_at = now() where email is not null;

create or replace function private.my_client_ids()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select cc.client_id from public.client_contacts cc
  where cc.profile_id = (select auth.uid()) and cc.portal_access
$$;

-- Claims the right to email a sign-in code, at most once a minute. True only
-- for the team and for contacts with portal access. App server only.
create or replace function public.claim_sign_in_code(p_email text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  claimed boolean := false;
begin
  update public.admin_users a set login_code_sent_at = now()
  where lower(a.email::text) = lower(p_email) and a.login_code_sent_at < now() - interval '1 minute';
  claimed := found;
  update public.client_contacts c set login_code_sent_at = now()
  where lower(c.email::text) = lower(p_email) and c.portal_access
    and c.login_code_sent_at < now() - interval '1 minute';
  return claimed or found;
end;
$$;
revoke execute on function public.claim_sign_in_code(text) from public, anon, authenticated;
grant execute on function public.claim_sign_in_code(text) to service_role;

-- Only what a client should see of their own record. The table itself also
-- holds the team's private notes and health score.
drop policy "Clients read own company" on public.clients;
drop policy "Clients read own contacts" on public.client_contacts;
create or replace function public.my_companies()
returns table (id uuid, company_name text, gstin text, billing_address text, can_approve boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select c.id, c.company_name, c.gstin, c.billing_address, bool_or(cc.can_approve)
  from public.clients c
  join public.client_contacts cc on cc.client_id = c.id
  where cc.profile_id = (select auth.uid()) and cc.portal_access
  group by c.id
  order by c.company_name
$$;
revoke execute on function public.my_companies() from public, anon;
grant execute on function public.my_companies() to authenticated;

-- ------------------------------------------------------------
-- 3. Owners and admins only: money, prices, the website, deleting clients
-- ------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'contracts', 'contract_services', 'services', 'invoices', 'invoice_items', 'payments',
    'expenses', 'site_media', 'clients'
  ] loop
    execute format('drop policy "Staff manage %1$s" on public.%1$I', t);
    execute format(
      'create policy "Admins manage %1$s" on public.%1$I for all to authenticated
         using ((select private.is_admin())) with check ((select private.is_admin()))', t);
  end loop;
end $$;
drop policy "Services catalogue readable" on public.services;

create policy "Staff read clients" on public.clients for select to authenticated
  using ((select private.is_staff()));
create policy "Staff add clients" on public.clients for insert to authenticated
  with check ((select private.is_staff()));
create policy "Staff edit clients" on public.clients for update to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));

drop policy "Staff manage site videos" on storage.objects;
create policy "Admins manage site videos" on storage.objects for all to authenticated
  using (bucket_id = 'site-videos' and (select private.is_admin()))
  with check (bucket_id = 'site-videos' and (select private.is_admin()));

-- Giving someone outside the team a way in is an owner's or admin's call.
create or replace function private.guard_portal_access()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if private.is_staff() and not private.is_admin() and (
       (tg_op = 'INSERT' and new.portal_access)
       or (tg_op = 'UPDATE' and (
             new.portal_access is distinct from old.portal_access
             or (old.portal_access and (new.email is distinct from old.email
                                        or new.client_id <> old.client_id
                                        or new.can_approve <> old.can_approve))))) then
    raise exception 'Only an owner or admin can change who uses the client portal.';
  end if;
  return new;
end;
$$;
create trigger client_contacts_guard_portal
  before insert or update on public.client_contacts
  for each row execute function private.guard_portal_access();

-- ------------------------------------------------------------
-- 4. Deliverables: versions and comments
-- ------------------------------------------------------------
create table public.task_versions (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks (id) on delete cascade,
  version integer not null default 0,
  file_path text not null default '', -- in the client-files bucket
  link text not null default '',
  note text not null default '',
  shared_at timestamptz, -- when a client was first able to see it
  created_by uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  check (file_path <> '' or link <> ''),
  check (link = '' or link ~* '^https?://'),
  unique (task_id, version)
);
create index task_versions_created_by_idx on public.task_versions (created_by);

create table public.task_comments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks (id) on delete cascade,
  body text not null check (length(trim(body)) between 1 and 4000),
  is_internal boolean not null default true,
  author_id uuid references public.profiles (id) on delete set null,
  author_name text not null default '',
  from_client boolean not null default false,
  created_at timestamptz not null default now()
);
create index task_comments_task_idx on public.task_comments (task_id, created_at);
create index task_comments_author_idx on public.task_comments (author_id);

-- The preview link becomes version 1.
insert into public.task_versions (task_id, version, link, shared_at, created_by)
select t.id, 1, t.preview_url,
       case when t.status in ('client_approval', 'changes_requested', 'approved', 'published', 'done')
            then now() end, null
from public.tasks t where t.preview_url ~* '^https?://';
alter table public.tasks drop column preview_url;

-- Whoever writes is recorded by the database, so nobody can post as someone
-- else. The name is kept because clients can't read team profiles.
create or replace function private.stamp_author()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  me public.profiles;
begin
  select * into me from public.profiles p where p.id = (select auth.uid());
  new.author_id := me.id;
  new.from_client := coalesce(me.role = 'client', false);
  new.author_name := coalesce(
    nullif(me.full_name, ''),
    (select c.full_name from public.client_contacts c
     where c.profile_id = me.id and me.role = 'client' limit 1),
    split_part(me.email::text, '@', 1), '');
  new.created_at := now();
  return new;
end;
$$;
create trigger task_comments_stamp_author before insert on public.task_comments
  for each row execute function private.stamp_author();

-- New versions number themselves, and always go past us before a client.
create or replace function private.number_task_version()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform 1 from public.tasks t where t.id = new.task_id for update;
  select coalesce(max(v.version), 0) + 1 into new.version
  from public.task_versions v where v.task_id = new.task_id;
  new.shared_at := null;
  new.created_by := (select auth.uid());
  update public.tasks t set status = 'internal_review'
  where t.id = new.task_id and t.status in ('client_approval', 'approved');
  return new;
end;
$$;
create trigger task_versions_number before insert on public.task_versions
  for each row execute function private.number_task_version();

create or replace function private.guard_task_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  before_status text := case when tg_op = 'UPDATE' then old.status else 'todo' end;
begin
  if new.status = before_status then
    return new;
  end if;
  if private.is_staff() and not private.is_admin() then
    if new.status in ('client_approval', 'approved') then
      raise exception 'An owner or admin has to approve this first.';
    end if;
    if new.status in ('published', 'done')
       and before_status not in ('approved', 'published', 'done') then
      raise exception 'This has to be approved before it is finished.';
    end if;
  end if;
  if new.status = 'client_approval' then
    if not exists (select 1 from public.task_versions v where v.task_id = new.id) then
      raise exception 'Add a version for the client to look at first.';
    end if;
    new.client_feedback := '';
  end if;
  if new.status = 'approved' then
    new.approved_at := now();
    new.approved_by := (select auth.uid());
  elsif new.status not in ('published', 'done') then
    new.approved_at := null;
    new.approved_by := null;
  end if;
  return new;
end;
$$;
create trigger tasks_guard_status before insert or update on public.tasks
  for each row execute function private.guard_task_status();

create or replace function private.share_latest_version()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status in ('client_approval', 'approved', 'published', 'done') then
    update public.task_versions v set shared_at = now()
    where v.task_id = new.id and v.shared_at is null
      and v.version = (select max(x.version) from public.task_versions x where x.task_id = new.id);
  end if;
  return null;
end;
$$;
create trigger tasks_share_version after update of status on public.tasks
  for each row when (old.status is distinct from new.status)
  execute function private.share_latest_version();

-- Work stays out of a client's sight until a version was shared with them,
-- even if we asked for changes ourselves.
create or replace function private.task_is_shared(p_task_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.task_versions v where v.task_id = p_task_id and v.shared_at is not null)
$$;
grant execute on function private.task_is_shared(uuid) to authenticated;
drop policy "Clients read own deliverables" on public.tasks;
create policy "Clients read shared deliverables" on public.tasks for select to authenticated
  using (client_id in (select private.my_client_ids())
         and status in ('client_approval', 'changes_requested', 'approved', 'published', 'done')
         and private.task_is_shared(id));

-- The client's decision, with their words kept in the conversation.
create or replace function public.review_deliverable(p_task_id uuid, p_approve boolean, p_feedback text default '')
returns public.tasks
language plpgsql
security definer
set search_path = ''
as $$
declare
  result public.tasks;
  said text := trim(coalesce(p_feedback, ''));
begin
  if not p_approve and said = '' then
    raise exception 'Say what you would like changed.';
  end if;
  update public.tasks t
  set status = case when p_approve then 'approved' else 'changes_requested' end,
      client_feedback = said
  where t.id = p_task_id
    and t.status = 'client_approval'
    and t.client_id in (
      select cc.client_id from public.client_contacts cc
      where cc.profile_id = (select auth.uid()) and cc.portal_access and cc.can_approve)
  returning t.* into result;

  if result.id is null then
    raise exception 'This is no longer waiting for your approval.';
  end if;
  if said <> '' then
    insert into public.task_comments (task_id, body, is_internal) values (p_task_id, said, false);
  end if;
  return result;
end;
$$;

-- ------------------------------------------------------------
-- 5. Lumen chat. client_id is null for the team's own channel.
-- ------------------------------------------------------------
create table public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients (id) on delete cascade,
  body text not null check (length(trim(body)) between 1 and 4000),
  author_id uuid references public.profiles (id) on delete set null,
  author_name text not null default '',
  from_client boolean not null default false,
  created_at timestamptz not null default now()
);
create index chat_messages_client_idx on public.chat_messages (client_id, created_at desc);
create index chat_messages_author_idx on public.chat_messages (author_id);
create trigger chat_messages_stamp_author before insert on public.chat_messages
  for each row execute function private.stamp_author();

create table public.chat_reads (
  profile_id uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  channel text not null, -- 'team' or a client id
  read_at timestamptz not null default now(),
  primary key (profile_id, channel)
);

-- Marks a channel read using the database's clock, not the reader's.
create or replace function public.mark_chat_read(p_channel text)
returns void
language sql
security invoker
set search_path = ''
as $$
  insert into public.chat_reads (profile_id, channel, read_at)
  values ((select auth.uid()), p_channel, now())
  on conflict (profile_id, channel) do update set read_at = now()
$$;

-- One row for each channel with messages the caller can see.
create or replace function public.chat_channels()
returns table (channel text, last_at timestamptz, unread bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(m.client_id::text, 'team'), max(m.created_at),
         count(*) filter (where m.author_id is distinct from (select auth.uid())
                            and m.created_at > coalesce(r.read_at, 'epoch'))
  from public.chat_messages m
  left join public.chat_reads r
    on r.profile_id = (select auth.uid()) and r.channel = coalesce(m.client_id::text, 'team')
  group by 1
$$;
revoke execute on function public.mark_chat_read(text), public.chat_channels() from public, anon;
grant execute on function public.mark_chat_read(text), public.chat_channels() to authenticated;

-- ------------------------------------------------------------
-- 6. Access to the new tables and files
-- ------------------------------------------------------------
revoke all on public.task_versions, public.task_comments, public.chat_messages, public.chat_reads
  from anon, authenticated;
grant select, insert, delete on public.task_versions to authenticated;
grant select, insert on public.task_comments, public.chat_messages to authenticated;
grant select, insert, update on public.chat_reads to authenticated;
grant all on public.task_versions, public.task_comments, public.chat_messages, public.chat_reads
  to service_role;

alter table public.task_versions enable row level security;
alter table public.task_comments enable row level security;
alter table public.chat_messages enable row level security;
alter table public.chat_reads enable row level security;

create policy "Staff manage versions" on public.task_versions for all to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "Clients read shared versions" on public.task_versions for select to authenticated
  using (shared_at is not null
         and task_id in (select t.id from public.tasks t
                         where t.client_id in (select private.my_client_ids())));

create policy "Staff use comments" on public.task_comments for all to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "Clients read shared comments" on public.task_comments for select to authenticated
  using (not is_internal
         and task_id in (select t.id from public.tasks t
                         where t.client_id in (select private.my_client_ids())));
create policy "Clients comment on their work" on public.task_comments for insert to authenticated
  with check (not is_internal
              and task_id in (select t.id from public.tasks t
                              where t.client_id in (select private.my_client_ids())));

create policy "Staff use chat" on public.chat_messages for all to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "Clients read own chat" on public.chat_messages for select to authenticated
  using (client_id in (select private.my_client_ids()));
create policy "Clients write own chat" on public.chat_messages for insert to authenticated
  with check (client_id in (select private.my_client_ids()));

create policy "Own read marks" on public.chat_reads for all to authenticated
  using (profile_id = (select auth.uid())) with check (profile_id = (select auth.uid()));

-- A client can open a file only once the version it belongs to was shared.
create or replace function private.can_open_file(p_path text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.task_versions v join public.tasks t on t.id = v.task_id
    where v.file_path = p_path and v.shared_at is not null
      and t.status in ('client_approval', 'changes_requested', 'approved', 'published', 'done')
      and t.client_id in (select private.my_client_ids()))
$$;
grant execute on function private.can_open_file(text) to authenticated;
drop policy "Clients read own files" on storage.objects;
create policy "Clients read shared files" on storage.objects for select to authenticated
  using (bucket_id = 'client-files' and (select private.can_open_file(name)));
