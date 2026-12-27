import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  createInvoice,
  insert,
  remove,
  useClients,
  useExpenses,
  useInvoices,
  useSave,
  useServices,
  type Invoice,
} from "../data";
import { cn } from "@/lib/utils";
import { daysFromToday, formatDay, formatMoney, moneyInput, parseMoney, today } from "../format";
import { EXPENSE_TYPES, INVOICE_STATUSES, label } from "../labels";
import { amountDue, invoiceState } from "../money";
import type { Open } from "../search";
import {
  Button,
  Card,
  ConfirmButton,
  Empty,
  Field,
  FormDialog,
  inputClass,
  Loaded,
  PageHeader,
  Pill,
  Select,
  type Tone,
} from "../ui";
import type { Member } from "../useTeamSession";
import InvoicePanel from "./InvoicePanel";

const TONES: Record<string, Tone> = {
  paid: "green",
  overdue: "red",
  sent: "blue",
  partially_paid: "orange",
};

export default function MoneyView({
  id,
  open,
  member,
}: {
  id?: string;
  open: Open;
  member: Member;
}) {
  const [tab, setTab] = useState<"invoices" | "expenses">("invoices");
  const [adding, setAdding] = useState(false);
  const clients = useClients();
  const clientNames = Object.fromEntries(clients.data?.map((c) => [c.id, c.company_name]) ?? []);

  return (
    <>
      <PageHeader title="Money">
        <div role="group" aria-label="Show" className="flex rounded-lg border border-neutral-300">
          {(["invoices", "expenses"] as const).map((t) => (
            <Button
              key={t}
              look="quiet"
              aria-pressed={tab === t}
              className={tab === t ? "bg-neutral-200" : ""}
              onClick={() => setTab(t)}
            >
              {t === "invoices" ? "Invoices" : "Expenses"}
            </Button>
          ))}
        </div>
        <Button
          look="primary"
          disabled={tab === "invoices" && !clients.data?.length}
          onClick={() => setAdding(true)}
        >
          <Plus className="h-4 w-4" aria-hidden />
          {tab === "invoices" ? "New invoice" : "Add expense"}
        </Button>
      </PageHeader>
      {tab === "invoices" ? (
        <Invoices id={id} open={open} clientNames={clientNames} member={member} />
      ) : (
        <Expenses clientNames={clientNames} />
      )}
      {adding && tab === "invoices" && (
        <NewInvoice clientNames={clientNames} open={open} onClose={() => setAdding(false)} />
      )}
      {adding && tab === "expenses" && (
        <NewExpense clientNames={clientNames} member={member} onClose={() => setAdding(false)} />
      )}
    </>
  );
}

function Invoices({
  id,
  open,
  clientNames,
  member,
}: {
  id?: string;
  open: Open;
  clientNames: Record<string, string>;
  member: Member;
}) {
  const invoices = useInvoices();
  return (
    <Loaded query={invoices}>
      {(all: Invoice[]) => {
        const selected = all.find((i) => i.id === id);
        return (
          <>
            <Card className="overflow-x-auto">
              {all.length === 0 ? (
                <Empty>
                  {Object.keys(clientNames).length === 0
                    ? "Invoices belong to a client, so add a client first."
                    : "No invoices yet."}
                </Empty>
              ) : (
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-neutral-200 text-neutral-600">
                    <tr>
                      <th className="px-4 py-3 font-medium">Invoice</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="hidden px-4 py-3 font-medium sm:table-cell">Due</th>
                      <th className="px-4 py-3 text-right font-medium">Total</th>
                      <th className="hidden px-4 py-3 text-right font-medium sm:table-cell">
                        Still owed
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200">
                    {all.map((i) => (
                      <tr
                        key={i.id}
                        onClick={() => open(i.id)}
                        className="cursor-pointer hover:bg-neutral-50"
                      >
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            className="cursor-pointer text-left font-medium hover:underline"
                          >
                            {i.invoice_number}
                          </button>
                          <div className="text-neutral-600">{clientNames[i.client_id]}</div>
                        </td>
                        <td className="px-4 py-3">
                          <Pill tone={TONES[invoiceState(i)]}>
                            {label(INVOICE_STATUSES, invoiceState(i))}
                          </Pill>
                        </td>
                        <td className="hidden px-4 py-3 sm:table-cell">{formatDay(i.due_date)}</td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {formatMoney(i.total_paise ?? 0)}
                        </td>
                        <td className="hidden px-4 py-3 text-right tabular-nums sm:table-cell">
                          {amountDue(i) ? formatMoney(amountDue(i)) : "–"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </Card>
            {selected && (
              <InvoicePanel key={selected.id} invoice={selected} open={open} member={member} />
            )}
          </>
        );
      }}
    </Loaded>
  );
}

type Line = { description: string; quantity: string; price: string };
const EMPTY_LINE: Line = { description: "", quantity: "1", price: "" };

function NewInvoice({
  clientNames,
  open,
  onClose,
}: {
  clientNames: Record<string, string>;
  open: Open;
  onClose: () => void;
}) {
  const save = useSave();
  const services = useServices().data?.filter((s) => s.is_active) ?? [];
  const [clientId, setClientId] = useState("");
  const [issueDate, setIssueDate] = useState(today());
  const [dueDate, setDueDate] = useState(daysFromToday(15));
  const [tax, setTax] = useState("0");
  const [notes, setNotes] = useState("");
  const [lines, setLines] = useState<Line[]>([EMPTY_LINE]);
  const [error, setError] = useState("");

  const setLine = (index: number, changes: Partial<Line>) =>
    setLines(lines.map((l, i) => (i === index ? { ...l, ...changes } : l)));
  const describe = (index: number, description: string) => {
    const known = services.find((s) => s.name === description);
    const price = lines[index].price || moneyInput(known?.default_price_paise ?? 0);
    setLine(index, { description, price });
  };
  const subtotal = lines.reduce(
    (sum, l) => sum + Math.round((parseMoney(l.price) ?? 0) * (Number(l.quantity) || 0)),
    0,
  );
  const total = subtotal + Math.round((subtotal * (Number(tax) || 0)) / 100);

  const submit = () => {
    const items: { description: string; quantity: number; unit_price_paise: number }[] = [];
    for (const line of lines) {
      const price = parseMoney(line.price);
      const quantity = Number(line.quantity);
      if (price === null || !(quantity > 0)) {
        return setError("Every line needs a quantity and a price, like 45000.");
      }
      items.push({ description: line.description.trim(), quantity, unit_price_paise: price });
    }
    if (dueDate < issueDate) return setError("The due date is before the invoice date.");
    save.mutate({
      run: async () => {
        const newId = await createInvoice({
          clientId,
          issueDate,
          dueDate,
          taxPercent: Number(tax) || 0,
          notes: notes.trim(),
          items,
        });
        onClose();
        open(newId);
      },
      done: "Invoice saved as a draft",
    });
  };

  return (
    <FormDialog
      wide
      title="New invoice"
      submit="Save draft"
      busy={save.isPending}
      onSubmit={submit}
      onClose={onClose}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Client">
          {(id) => (
            <Select
              id={id}
              required
              placeholder="Choose a client"
              options={clientNames}
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
            />
          )}
        </Field>
        <Field label="Invoice date">
          {(id) => (
            <input
              id={id}
              type="date"
              required
              className={inputClass}
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
            />
          )}
        </Field>
        <Field label="Due">
          {(id) => (
            <input
              id={id}
              type="date"
              required
              className={inputClass}
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          )}
        </Field>
      </div>

      <fieldset>
        <legend className="mb-1 text-sm font-medium text-neutral-700">Lines</legend>
        <datalist id="invoice-services">
          {services.map((s) => (
            <option key={s.id} value={s.name} />
          ))}
        </datalist>
        <div className="space-y-2">
          {lines.map((line, index) => (
            <div key={index} className="flex flex-wrap gap-2 sm:flex-nowrap">
              <input
                aria-label={`Line ${index + 1} description`}
                placeholder="Description"
                list="invoice-services"
                required
                className={inputClass}
                value={line.description}
                onChange={(e) => describe(index, e.target.value)}
              />
              <input
                aria-label={`Line ${index + 1} quantity`}
                inputMode="decimal"
                required
                className={cn(inputClass, "w-16 shrink-0")}
                value={line.quantity}
                onChange={(e) => setLine(index, { quantity: e.target.value })}
              />
              <input
                aria-label={`Line ${index + 1} price`}
                placeholder="₹ each"
                inputMode="decimal"
                required
                className={cn(inputClass, "w-28 shrink-0")}
                value={line.price}
                onChange={(e) => setLine(index, { price: e.target.value })}
              />
              <Button
                look="quiet"
                aria-label={`Remove line ${index + 1}`}
                disabled={lines.length === 1}
                onClick={() => setLines(lines.filter((_, i) => i !== index))}
              >
                <Trash2 className="h-4 w-4" aria-hidden />
              </Button>
            </div>
          ))}
        </div>
        <Button look="quiet" className="mt-2" onClick={() => setLines([...lines, EMPTY_LINE])}>
          <Plus className="h-4 w-4" aria-hidden /> Add line
        </Button>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="GST (%)" hint="Leave at 0 if you aren't registered for GST.">
          {(id) => (
            <input
              id={id}
              type="number"
              min={0}
              max={100}
              step="0.01"
              className={inputClass}
              value={tax}
              onChange={(e) => setTax(e.target.value)}
            />
          )}
        </Field>
        <p className="self-center text-right text-sm text-neutral-600">
          Total{" "}
          <span className="block text-xl font-semibold text-neutral-900">{formatMoney(total)}</span>
        </p>
      </div>
      <Field label="Note on the invoice" hint="For example, how to pay.">
        {(id) => (
          <textarea
            id={id}
            rows={2}
            className={inputClass}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        )}
      </Field>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </FormDialog>
  );
}

function Expenses({ clientNames }: { clientNames: Record<string, string> }) {
  const expenses = useExpenses();
  const save = useSave();
  return (
    <Loaded query={expenses}>
      {(all) => (
        <Card className="overflow-x-auto">
          {all.length === 0 ? (
            <Empty>No expenses yet.</Empty>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-200 text-neutral-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Expense</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 text-right font-medium">Amount</th>
                  <th className="px-4 py-3">
                    <span className="sr-only">Delete</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {all.map((e) => (
                  <tr key={e.id}>
                    <td className="px-4 py-3">
                      <span className="font-medium">
                        {e.description || label(EXPENSE_TYPES, e.category)}
                      </span>
                      <div className="text-neutral-600">
                        {[label(EXPENSE_TYPES, e.category), e.client_id && clientNames[e.client_id]]
                          .filter(Boolean)
                          .join(" · ")}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">{formatDay(e.spent_on)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {formatMoney(e.amount_paise)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <ConfirmButton
                        question="Delete?"
                        onConfirm={() => save.mutate({ run: () => remove("expenses", e.id) })}
                      >
                        Delete
                      </ConfirmButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      )}
    </Loaded>
  );
}

function NewExpense({
  clientNames,
  member,
  onClose,
}: {
  clientNames: Record<string, string>;
  member: Member;
  onClose: () => void;
}) {
  const save = useSave();
  const [form, setForm] = useState({
    description: "",
    category: "tools",
    amount: "",
    spent_on: today(),
    client_id: "",
  });
  const [error, setError] = useState("");
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm({ ...form, [key]: e.target.value });

  const submit = () => {
    const amount = parseMoney(form.amount);
    if (!amount) return setError("Enter an amount, like 1200.");
    save.mutate({
      run: async () => {
        await insert("expenses", {
          description: form.description.trim(),
          category: form.category,
          amount_paise: amount,
          spent_on: form.spent_on,
          client_id: form.client_id || null,
          recorded_by: member.id,
        });
        onClose();
      },
    });
  };

  return (
    <FormDialog
      title="Add expense"
      submit="Add expense"
      busy={save.isPending}
      onSubmit={submit}
      onClose={onClose}
    >
      <Field label="What for">
        {(id) => (
          <input
            id={id}
            required
            className={inputClass}
            value={form.description}
            onChange={set("description")}
          />
        )}
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Amount (₹)">
          {(id) => (
            <input
              id={id}
              required
              inputMode="decimal"
              className={inputClass}
              value={form.amount}
              onChange={set("amount")}
            />
          )}
        </Field>
        <Field label="Date">
          {(id) => (
            <input
              id={id}
              required
              type="date"
              className={inputClass}
              value={form.spent_on}
              onChange={set("spent_on")}
            />
          )}
        </Field>
        <Field label="Type">
          {(id) => (
            <Select
              id={id}
              options={EXPENSE_TYPES}
              value={form.category}
              onChange={set("category")}
            />
          )}
        </Field>
        <Field label="For a client?">
          {(id) => (
            <Select
              id={id}
              placeholder="No, general"
              options={clientNames}
              value={form.client_id}
              onChange={set("client_id")}
            />
          )}
        </Field>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </FormDialog>
  );
}
