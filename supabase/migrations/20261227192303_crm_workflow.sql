-- ============================================================
-- Lumen & Co: CRM workflow (sprint 2)
--
-- The CRM talks to these tables directly as the signed-in team member, so
-- everything that must happen together happens here, in the database:
--   * team access: changing admin_users changes the person's role at once
--   * leads: every enquiry and stage change lands on the lead's timeline
--   * convert_lead(): lead -> client + primary contact, in one step
--   * create_invoice(): invoice number + lines + tax, in one step
--   * payments keep the invoice status right
-- ============================================================

-- ------------------------------------------------------------
-- 1. Team access
-- ------------------------------------------------------------

-- When the last sign-in code was emailed. The app server only sends another
-- one after a minute, so the public "send me a code" call can't spam an inbox.
alter table public.admin_users add column login_code_sent_at timestamptz not null default 'epoch';

-- handle_new_user() copies the role when someone first signs in. This keeps
-- it right afterwards, including when access is taken away.
create or replace function private.sync_team_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op in ('UPDATE', 'DELETE') and (tg_op = 'DELETE' or old.email <> new.email) then
    update public.profiles p set role = 'client'
    where lower(p.email::text) = lower(old.email::text);
  end if;
  if tg_op in ('INSERT', 'UPDATE') then
    update public.profiles p set role = new.role
    where lower(p.email::text) = lower(new.email::text);
  end if;
  return null;
end;
$$;

create trigger admin_users_sync_role
  after insert or delete or update of email, role on public.admin_users
  for each row execute function private.sync_team_role();

-- The last owner can't be removed or demoted, which would lock everyone out.
create or replace function private.keep_one_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.role = 'owner'
     and (tg_op = 'DELETE' or new.role <> 'owner')
     and not exists (
       select 1 from public.admin_users a where a.role = 'owner' and a.email <> old.email
     ) then
    raise exception 'There must always be at least one owner.';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

create trigger admin_users_keep_one_owner
  before delete or update of role on public.admin_users
  for each row execute function private.keep_one_owner();

-- ------------------------------------------------------------
-- 2. Leads
-- ------------------------------------------------------------

-- Leads added by hand often start with only a phone number.
alter table public.leads alter column email drop not null;
alter table public.leads add constraint leads_email_or_phone
  check (coalesce(email::text, '') <> '' or coalesce(phone, '') <> '');
alter table public.client_contacts alter column email drop not null;

-- The public form may only fill in what a visitor types. Score, value, notes,
-- owner and the portal link stay ours.
revoke insert on public.leads from anon;
grant insert (name, email, phone, company, website, budget, goal, message, source, utm)
  on public.leads to anon;

create or replace function private.log_lead_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  who text := coalesce(
    (select nullif(p.full_name, '') from public.profiles p where p.id = (select auth.uid())),
    (select p.email::text from public.profiles p where p.id = (select auth.uid())),
    'website');
begin
  if tg_op = 'INSERT' then
    insert into public.lead_events (lead_id, kind, detail, actor)
    values (new.id, 'created', new.source, who);
  elsif new.status is distinct from old.status then
    insert into public.lead_events (lead_id, kind, detail, actor)
    values (new.id, 'stage', new.status, who);
  end if;
  return null;
end;
$$;

create trigger leads_log_change
  after insert or update of status on public.leads
  for each row execute function private.log_lead_change();

-- Turns a lead into a client with its primary contact, marks the lead won and
-- links the two. Calling it again returns the same client.
create or replace function public.convert_lead(p_lead_id uuid)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  l public.leads;
  new_client uuid;
begin
  select * into l from public.leads where id = p_lead_id for update;
  if l.id is null then
    raise exception 'Lead not found';
  end if;
  if l.converted_client_id is not null then
    return l.converted_client_id;
  end if;

  insert into public.clients (company_name, website, status, onboarded_on, notes)
  values (coalesce(nullif(trim(l.company), ''), l.name), coalesce(l.website, ''),
          'onboarding', current_date, l.notes)
  returning id into new_client;

  insert into public.client_contacts (client_id, full_name, email, phone, is_primary)
  values (new_client, l.name, l.email, coalesce(l.phone, ''), true);

  update public.leads
  set status = 'won', converted_client_id = new_client, next_action_at = null
  where id = l.id;

  return new_client;
end;
$$;

-- ------------------------------------------------------------
-- 3. Invoices and payments
-- ------------------------------------------------------------

-- p_items: [{"description": "...", "quantity": 1, "unit_price_paise": 100000}]
create or replace function public.create_invoice(
  p_client_id uuid,
  p_issue_date date,
  p_due_date date,
  p_tax_percent numeric,
  p_items jsonb,
  p_notes text default '',
  p_contract_id uuid default null
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  yr text := to_char(p_issue_date, 'YYYY');
  next_no integer;
  inv uuid;
begin
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'An invoice needs at least one line.';
  end if;
  if p_tax_percent < 0 or p_tax_percent > 100 then
    raise exception 'Tax must be between 0 and 100 percent.';
  end if;
  if p_due_date < p_issue_date then
    raise exception 'The due date is before the invoice date.';
  end if;

  -- One at a time, so two people can't take the same number.
  perform pg_advisory_xact_lock(hashtext('lumen_invoice_number'));
  select coalesce(max(substring(i.invoice_number from '^LC-\d{4}-(\d+)$')::integer), 0) + 1
  into next_no
  from public.invoices i
  where i.invoice_number like 'LC-' || yr || '-%';

  insert into public.invoices (invoice_number, client_id, contract_id, issue_date, due_date, notes)
  values ('LC-' || yr || '-' || lpad(next_no::text, 4, '0'),
          p_client_id, p_contract_id, p_issue_date, p_due_date, coalesce(p_notes, ''))
  returning id into inv;

  insert into public.invoice_items (invoice_id, description, quantity, unit_price_paise, sort_order)
  select inv, item ->> 'description', (item ->> 'quantity')::numeric,
         (item ->> 'unit_price_paise')::bigint, ord
  from jsonb_array_elements(p_items) with ordinality as x(item, ord);

  -- invoice_items_recalc has filled in the subtotal by now.
  update public.invoices i
  set tax_paise = round(i.subtotal_paise * p_tax_percent / 100)
  where i.id = inv;

  return inv;
end;
$$;

create or replace function private.sync_invoice_payment_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  target uuid := coalesce(new.invoice_id, old.invoice_id);
  inv public.invoices;
  paid bigint;
  last_paid timestamptz;
begin
  select * into inv from public.invoices where id = target for update;
  if inv.id is null then
    return null; -- the invoice itself is being deleted
  end if;
  if tg_op = 'INSERT' and inv.status = 'void' then
    raise exception 'This invoice is void, so it can''t take a payment.';
  end if;

  select coalesce(sum(p.amount_paise), 0), max(p.paid_at) into paid, last_paid
  from public.payments p where p.invoice_id = target;

  update public.invoices i
  set status = case
        when paid = 0 and i.status in ('paid', 'partially_paid') then 'sent'
        when paid = 0 then i.status
        when paid >= i.total_paise then 'paid'
        else 'partially_paid' end,
      paid_at = case when paid > 0 and paid >= i.total_paise then last_paid end
  where i.id = target;
  return null;
end;
$$;

create trigger payments_sync_invoice
  after insert or update or delete on public.payments
  for each row execute function private.sync_invoice_payment_status();

-- ------------------------------------------------------------
-- 4. Who may call what
-- ------------------------------------------------------------
revoke execute on function public.convert_lead(uuid) from public, anon;
grant execute on function public.convert_lead(uuid) to authenticated;
revoke execute on function
  public.create_invoice(uuid, date, date, numeric, jsonb, text, uuid) from public, anon;
grant execute on function
  public.create_invoice(uuid, date, date, numeric, jsonb, text, uuid) to authenticated;

-- ------------------------------------------------------------
-- 5. Reels uploaded for the public site must play for visitors
-- ------------------------------------------------------------
update storage.buckets set public = true where id = 'site-videos';
