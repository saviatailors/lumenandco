import { useState } from "react";
import { Mail, MessageCircle, Pencil, Phone, Plus } from "lucide-react";
import {
  insert,
  makeMainContact,
  remove,
  removeWithFiles,
  update,
  useClientActivity,
  useInvoices,
  useSave,
  useServices,
  useTasks,
  type Client,
  type Patch,
} from "../data";
import {
  formatDateTime,
  formatDay,
  formatMoney,
  moneyInput,
  parseMoney,
  today,
  whatsappLink,
} from "../format";
import {
  BILLING_CYCLES,
  CLIENT_STATUSES,
  CONTACT_CHANNELS,
  CONTRACT_STATUSES,
  FINISHED_TASKS,
  INVOICE_STATUSES,
  label,
  TASK_STATUSES,
} from "../labels";
import { amountDue, invoiceState } from "../money";
import type { Open } from "../search";
import {
  AutoSaveInput,
  Button,
  buttonClass,
  ConfirmButton,
  Field,
  FormDialog,
  inputClass,
  Panel,
  Pill,
  Section,
  Select,
} from "../ui";
import { isAdmin, type Member } from "../useTeamSession";
import EmailDialog from "../EmailDialog";
import InvoiceForm, { type InvoiceStart } from "./InvoiceForm";
import LogForm from "./LogForm";

type Contract = Client["contracts"][number];
type Contact = Client["client_contacts"][number];

/** How many months one bill covers. */
const MONTHS: Record<string, number> = { quarterly: 3, annual: 12 };

export default function ClientPanel({
  client,
  open,
  member,
}: {
  client: Client;
  open: Open;
  member: Member;
}) {
  const save = useSave();
  const activity = useClientActivity(client.id);
  const tasks = useTasks().data?.filter(
    (t) => t.client_id === client.id && !FINISHED_TASKS.includes(t.status),
  );
  const invoices = useInvoices().data?.filter((i) => i.client_id === client.id);
  const [emailTo, setEmailTo] = useState<{ email: string; name: string } | null>(null);
  const [contact, setContact] = useState<Contact | "new" | null>(null);
  const [invoicing, setInvoicing] = useState<InvoiceStart | null>(null);
  const [contract, setContract] = useState<Contract | "new" | null>(null);

  const patch = (changes: Patch<"clients">) =>
    save.mutate({ run: () => update("clients", client.id, changes) });
  const log = (channel: string, summary: string) =>
    insert("activities", { client_id: client.id, channel, summary, actor_id: member.id });

  return (
    <Panel
      title={client.company_name}
      subtitle={client.onboarded_on ? `Client since ${formatDay(client.onboarded_on)}` : undefined}
      onClose={() => open()}
    >
      <Section
        title="Contacts"
        action={
          <Button onClick={() => setContact("new")}>
            <Plus className="h-4 w-4" aria-hidden /> Add contact
          </Button>
        }
      >
        <ul className="space-y-3 text-sm">
          {client.client_contacts.map((c) => {
            const chat = c.phone ? whatsappLink(c.phone) : null;
            return (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium">
                    {c.full_name} {c.is_primary && <Pill>Main contact</Pill>}{" "}
                    {c.job_title && (
                      <span className="font-normal text-neutral-600">{c.job_title}</span>
                    )}
                  </p>
                  <p className="text-neutral-600">
                    {[c.email, c.phone].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <div className="flex gap-1">
                  {c.email && (
                    <Button
                      look="quiet"
                      aria-label={`Email ${c.full_name}`}
                      onClick={() => setEmailTo({ email: c.email!, name: c.full_name })}
                    >
                      <Mail className="h-4 w-4" aria-hidden />
                    </Button>
                  )}
                  {chat && (
                    <a
                      className={buttonClass("quiet")}
                      aria-label={`WhatsApp ${c.full_name}`}
                      href={chat}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden />
                    </a>
                  )}
                  {c.phone && (
                    <a
                      className={buttonClass("quiet")}
                      aria-label={`Call ${c.full_name}`}
                      href={`tel:${c.phone}`}
                    >
                      <Phone className="h-4 w-4" aria-hidden />
                    </a>
                  )}
                  <Button
                    look="quiet"
                    aria-label={`Edit ${c.full_name}`}
                    onClick={() => setContact(c)}
                  >
                    <Pencil className="h-4 w-4" aria-hidden />
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      </Section>

      {isAdmin(member) && (
        <Section
          title="Contracts"
          action={
            <Button onClick={() => setContract("new")}>
              <Plus className="h-4 w-4" aria-hidden /> Add contract
            </Button>
          }
        >
          {client.contracts.length === 0 && (
            <p className="text-sm text-neutral-600">No contract yet.</p>
          )}
          <ul className="space-y-2 text-sm">
            {client.contracts.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => setContract(c)}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border border-neutral-200 p-3 text-left hover:bg-neutral-50"
                >
                  <span>
                    <span className="block font-medium">{c.package_name}</span>
                    <span className="text-neutral-600">
                      From {formatDay(c.start_date)}
                      {c.renewal_date && `, renews ${formatDay(c.renewal_date)}`}
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="block tabular-nums">
                      {formatMoney(c.monthly_value_paise)}
                      {c.billing_cycle !== "one_off" && " / month"}
                    </span>
                    <Pill tone={c.status === "active" ? "green" : "grey"}>
                      {label(CONTRACT_STATUSES, c.status)}
                    </Pill>
                  </span>
                </button>
                <Button
                  look="quiet"
                  className="mt-1"
                  onClick={() =>
                    setInvoicing({
                      clientId: client.id,
                      contractId: c.id,
                      description: c.package_name,
                      pricePaise: c.monthly_value_paise * (MONTHS[c.billing_cycle] ?? 1),
                    })
                  }
                >
                  Invoice this contract
                </Button>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section
        title="Open work"
        action={
          <div className="flex gap-2">
            <Button onClick={() => open(client.id, "chat")}>Chat</Button>
            <Button onClick={() => open(undefined, "work")}>All work</Button>
          </div>
        }
      >
        {!tasks?.length && <p className="text-sm text-neutral-600">Nothing open.</p>}
        <ul className="divide-y divide-neutral-200 text-sm">
          {tasks?.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => open(t.id, "work")}
                className="flex w-full cursor-pointer justify-between gap-3 py-2 text-left hover:underline"
              >
                <span>{t.title}</span>
                <span className="shrink-0 text-neutral-600">
                  {label(TASK_STATUSES, t.status)}
                  {t.due_date && `, ${formatDay(t.due_date)}`}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Section>

      {isAdmin(member) && (
        <Section
          title="Invoices"
          action={
            <div className="flex gap-2">
              <Button onClick={() => setInvoicing({ clientId: client.id })}>
                <Plus className="h-4 w-4" aria-hidden /> New invoice
              </Button>
              <Button onClick={() => open(undefined, "money")}>All invoices</Button>
            </div>
          }
        >
          {!invoices?.length && <p className="text-sm text-neutral-600">No invoices yet.</p>}
          <ul className="divide-y divide-neutral-200 text-sm">
            {invoices?.map((i) => (
              <li key={i.id}>
                <button
                  type="button"
                  onClick={() => open(i.id, "money")}
                  className="flex w-full cursor-pointer justify-between gap-3 py-2 text-left hover:underline"
                >
                  <span>
                    {i.invoice_number} · {label(INVOICE_STATUSES, invoiceState(i))}
                  </span>
                  <span className="shrink-0 tabular-nums">
                    {formatMoney(i.total_paise ?? 0)}
                    {amountDue(i) > 0 && ` (${formatMoney(amountDue(i))} due)`}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="Details">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Status">
            {(id) => (
              <Select
                id={id}
                options={CLIENT_STATUSES}
                value={client.status}
                onChange={(e) =>
                  patch({
                    status: e.target.value,
                    churned_on: e.target.value === "churned" ? today() : null,
                  })
                }
              />
            )}
          </Field>
          {(
            [
              ["company_name", "Company"],
              ["industry", "Industry"],
              ["city", "City"],
              ["website", "Website"],
              ["gstin", "GSTIN"],
            ] as const
          ).map(([key, text]) => (
            <Field key={key} label={text}>
              {(id) => (
                <AutoSaveInput
                  id={id}
                  value={client[key]}
                  onSave={(value) => {
                    if (value || key !== "company_name") patch({ [key]: value });
                  }}
                />
              )}
            </Field>
          ))}
          <Field label="Billing address" className="sm:col-span-2">
            {(id) => (
              <AutoSaveInput
                id={id}
                multiline
                value={client.billing_address}
                onSave={(billing_address) => patch({ billing_address })}
              />
            )}
          </Field>
          <Field label="Notes (team only)" className="sm:col-span-2">
            {(id) => (
              <AutoSaveInput
                id={id}
                multiline
                value={client.notes}
                onSave={(notes) => patch({ notes })}
              />
            )}
          </Field>
        </div>
      </Section>

      <Section title="History">
        <LogForm channels={CONTACT_CHANNELS} onLog={log} />
        <ol className="mt-4 space-y-3 text-sm">
          {activity.data?.map((a) => (
            <li key={a.id} className="border-l-2 border-neutral-200 pl-3">
              <p className="text-neutral-600">
                {label(CONTACT_CHANNELS, a.channel)}
                {a.profiles && ` by ${a.profiles.full_name || a.profiles.email}`} ·{" "}
                {formatDateTime(a.occurred_at)}
              </p>
              <p className="whitespace-pre-wrap break-words">{a.summary}</p>
            </li>
          ))}
        </ol>
      </Section>

      {isAdmin(member) && (
        <Section title="Delete">
          {invoices?.length ? (
            <p className="text-sm text-neutral-600">
              Clients with invoices can't be deleted. Set the status to Left instead.
            </p>
          ) : (
            <ConfirmButton
              question="Delete this client, its contracts, work and history for good?"
              onConfirm={() =>
                save.mutate({
                  run: async () => {
                    await removeWithFiles("clients", client.id);
                    open();
                  },
                  done: "Client deleted",
                })
              }
            >
              Delete client
            </ConfirmButton>
          )}
        </Section>
      )}

      {emailTo && (
        <EmailDialog
          to={emailTo.email}
          greeting={emailTo.name.split(" ")[0]}
          onClose={() => setEmailTo(null)}
          onSent={(subject, body) => log("email", `${subject}\n${body}`)}
        />
      )}
      {contact && (
        <ContactForm
          clientId={client.id}
          contact={contact === "new" ? null : contact}
          onClose={() => setContact(null)}
        />
      )}
      {invoicing && (
        <InvoiceForm
          start={invoicing}
          clientNames={{ [client.id]: client.company_name }}
          open={open}
          onClose={() => setInvoicing(null)}
        />
      )}
      {contract && (
        <ContractForm
          clientId={client.id}
          contract={contract === "new" ? null : contract}
          onClose={() => setContract(null)}
        />
      )}
    </Panel>
  );
}

function ContactForm({
  clientId,
  contact,
  onClose,
}: {
  clientId: string;
  contact: Contact | null;
  onClose: () => void;
}) {
  const save = useSave();
  const [form, setForm] = useState({
    full_name: contact?.full_name ?? "",
    job_title: contact?.job_title ?? "",
    email: contact?.email ?? "",
    phone: contact?.phone ?? "",
  });
  const run = (change: () => Promise<unknown>) =>
    save.mutate({
      run: async () => {
        await change();
        onClose();
      },
    });
  return (
    <FormDialog
      title={contact ? "Edit contact" : "Add contact"}
      submit={contact ? "Save" : "Add contact"}
      busy={save.isPending}
      onClose={onClose}
      onSubmit={() =>
        run(() => {
          const row = { ...form, email: form.email.trim() || null };
          return contact
            ? update("client_contacts", contact.id, row)
            : insert("client_contacts", { ...row, client_id: clientId });
        })
      }
    >
      {(
        [
          ["full_name", "Name", "text"],
          ["job_title", "Job title", "text"],
          ["email", "Email", "email"],
          ["phone", "Phone", "tel"],
        ] as const
      ).map(([key, text, type]) => (
        <Field key={key} label={text}>
          {(id) => (
            <input
              id={id}
              type={type}
              required={key === "full_name"}
              className={inputClass}
              value={form[key]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            />
          )}
        </Field>
      ))}
      {contact && !contact.is_primary && (
        <div className="flex flex-wrap gap-2">
          <Button
            disabled={save.isPending}
            onClick={() => run(() => makeMainContact(clientId, contact.id))}
          >
            Make main contact
          </Button>
          <ConfirmButton
            question="Remove this contact?"
            onConfirm={() => run(() => remove("client_contacts", contact.id))}
          >
            Remove
          </ConfirmButton>
        </div>
      )}
    </FormDialog>
  );
}

function ContractForm({
  clientId,
  contract,
  onClose,
}: {
  clientId: string;
  contract: Contract | null;
  onClose: () => void;
}) {
  const save = useSave();
  const services = useServices().data?.filter((s) => s.is_active) ?? [];
  const [form, setForm] = useState({
    package_name: contract?.package_name ?? "",
    value: moneyInput(contract?.monthly_value_paise ?? 0),
    billing_cycle: contract?.billing_cycle ?? "monthly",
    start_date: contract?.start_date ?? today(),
    renewal_date: contract?.renewal_date ?? "",
    status: contract?.status ?? "active",
  });
  const [error, setError] = useState("");
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm({ ...form, [key]: e.target.value });

  const submit = () => {
    const value = parseMoney(form.value);
    if (value === null) return setError("Enter the value as an amount, like 45000.");
    const row = {
      package_name: form.package_name.trim(),
      monthly_value_paise: value,
      billing_cycle: form.billing_cycle,
      start_date: form.start_date,
      renewal_date: form.renewal_date || null,
      status: form.status,
    };
    save.mutate({
      run: async () => {
        if (contract) await update("contracts", contract.id, row);
        else await insert("contracts", { ...row, client_id: clientId });
        onClose();
      },
    });
  };

  return (
    <FormDialog
      title={contract ? "Edit contract" : "Add contract"}
      submit="Save"
      busy={save.isPending}
      onSubmit={submit}
      onClose={onClose}
    >
      <Field label="What it covers">
        {(id) => (
          <>
            <input
              id={id}
              list={`${id}-services`}
              className={inputClass}
              required
              value={form.package_name}
              onChange={set("package_name")}
            />
            <datalist id={`${id}-services`}>
              {services.map((s) => (
                <option key={s.id} value={s.name} />
              ))}
            </datalist>
          </>
        )}
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={form.billing_cycle === "one_off" ? "Value (₹)" : "Value per month (₹)"}>
          {(id) => (
            <input
              id={id}
              inputMode="decimal"
              className={inputClass}
              required
              value={form.value}
              onChange={set("value")}
            />
          )}
        </Field>
        <Field label="Billed">
          {(id) => (
            <Select
              id={id}
              options={BILLING_CYCLES}
              value={form.billing_cycle}
              onChange={set("billing_cycle")}
            />
          )}
        </Field>
        <Field label="Starts">
          {(id) => (
            <input
              id={id}
              type="date"
              className={inputClass}
              required
              value={form.start_date}
              onChange={set("start_date")}
            />
          )}
        </Field>
        <Field label="Renews">
          {(id) => (
            <input
              id={id}
              type="date"
              className={inputClass}
              value={form.renewal_date}
              onChange={set("renewal_date")}
            />
          )}
        </Field>
        <Field label="Status">
          {(id) => (
            <Select
              id={id}
              options={CONTRACT_STATUSES}
              value={form.status}
              onChange={set("status")}
            />
          )}
        </Field>
      </div>
      {contract && (
        <ConfirmButton
          question="Delete this contract for good?"
          onConfirm={() =>
            save.mutate({
              run: async () => {
                await remove("contracts", contract.id);
                onClose();
              },
            })
          }
        >
          Delete contract
        </ConfirmButton>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </FormDialog>
  );
}
