-- ============================================================
-- Lumen & Co: business details, and two saves that must not half-finish
--
--   * business_details: who an invoice is from and how to pay it
--   * update_invoice(): a draft's lines, tax and dates change together
--   * add_client(): a client and its main contact are added together
-- ============================================================

create table public.business_details (
  id boolean primary key default true check (id), -- only ever one row
  name text not null default 'Lumen & Co' check (trim(name) <> ''),
  address text not null default '',
  gstin text not null default '',
  email text not null default '',
  phone text not null default '',
  payment_details text not null default '',
  gst_percent numeric(5, 2) not null default 0 check (gst_percent between 0 and 100)
);
insert into public.business_details default values;

revoke all on public.business_details from anon, authenticated;
grant select, update on public.business_details to authenticated;
grant all on public.business_details to service_role;
alter table public.business_details enable row level security;
-- Not every signed-in account: these include bank details.
create policy "Team and clients read business details" on public.business_details
  for select to authenticated
  using ((select private.is_staff()) or exists (select 1 from private.my_client_ids()));
create policy "Admins edit business details" on public.business_details
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- Same rules as create_invoice(). The number and the client stay as they are.
create or replace function public.update_invoice(
  p_invoice_id uuid,
  p_issue_date date,
  p_due_date date,
  p_tax_percent numeric,
  p_items jsonb,
  p_notes text default ''
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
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

  update public.invoices i
  set issue_date = p_issue_date, due_date = p_due_date, notes = coalesce(p_notes, '')
  where i.id = p_invoice_id and i.status = 'draft';
  if not found then
    raise exception 'Only a draft invoice can be changed.';
  end if;

  delete from public.invoice_items ii where ii.invoice_id = p_invoice_id;
  insert into public.invoice_items (invoice_id, description, quantity, unit_price_paise, sort_order)
  select p_invoice_id, item ->> 'description', (item ->> 'quantity')::numeric,
         (item ->> 'unit_price_paise')::bigint, ord
  from jsonb_array_elements(p_items) with ordinality as x(item, ord);

  -- invoice_items_recalc has filled in the subtotal by now.
  update public.invoices i
  set tax_paise = round(i.subtotal_paise * p_tax_percent / 100)
  where i.id = p_invoice_id;
end;
$$;

create or replace function public.add_client(
  p_company text, p_contact text, p_email text, p_phone text
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  new_client uuid;
begin
  insert into public.clients (company_name, onboarded_on)
  values (trim(p_company), current_date) returning id into new_client;
  insert into public.client_contacts (client_id, full_name, email, phone, is_primary)
  values (new_client, trim(p_contact), nullif(trim(p_email), ''), trim(p_phone), true);
  return new_client;
end;
$$;

revoke execute on function
  public.update_invoice(uuid, date, date, numeric, jsonb, text),
  public.add_client(text, text, text, text) from public, anon;
grant execute on function
  public.update_invoice(uuid, date, date, numeric, jsonb, text),
  public.add_client(text, text, text, text) to authenticated;
