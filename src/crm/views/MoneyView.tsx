import { useState } from "react";
import { Plus } from "lucide-react";
import {
  insert,
  remove,
  useClients,
  useExpenses,
  useInvoices,
  update,
  useSave,
  type Expense,
  type Invoice,
} from "../data";
import { formatDay, formatMoney, moneyInput, parseMoney, today } from "../format";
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
import InvoiceForm from "./InvoiceForm";
import InvoicePanel from "./InvoicePanel";
import MonthsTable from "./MonthsTable";

const TABS = { invoices: "Invoices", expenses: "Expenses", months: "By month" } as const;
type Tab = keyof typeof TABS;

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
  const [tab, setTab] = useState<Tab>("invoices");
  const [adding, setAdding] = useState(false);
  const clients = useClients();
  const clientNames = Object.fromEntries(clients.data?.map((c) => [c.id, c.company_name]) ?? []);

  return (
    <>
      <PageHeader title="Money">
        <div role="group" aria-label="Show" className="flex rounded-lg border border-neutral-300">
          {(Object.keys(TABS) as Tab[]).map((t) => (
            <Button
              key={t}
              look="quiet"
              aria-pressed={tab === t}
              className={tab === t ? "bg-neutral-200" : ""}
              onClick={() => setTab(t)}
            >
              {TABS[t]}
            </Button>
          ))}
        </div>
        {tab !== "months" && (
          <Button
            look="primary"
            disabled={tab === "invoices" && !clients.data?.length}
            onClick={() => setAdding(true)}
          >
            <Plus className="h-4 w-4" aria-hidden />
            {tab === "invoices" ? "New invoice" : "Add expense"}
          </Button>
        )}
      </PageHeader>
      {tab === "invoices" && (
        <Invoices id={id} open={open} clientNames={clientNames} member={member} />
      )}
      {tab === "expenses" && <Expenses clientNames={clientNames} member={member} />}
      {tab === "months" && <MonthsTable />}
      {adding && tab === "invoices" && (
        <InvoiceForm clientNames={clientNames} open={open} onClose={() => setAdding(false)} />
      )}
      {adding && tab === "expenses" && (
        <ExpenseForm clientNames={clientNames} member={member} onClose={() => setAdding(false)} />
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
  const [clientId, setClientId] = useState("");
  const [status, setStatus] = useState("");
  return (
    <Loaded query={invoices}>
      {(all: Invoice[]) => {
        const selected = all.find((i) => i.id === id);
        const shown = all.filter(
          (i) =>
            (!clientId || i.client_id === clientId) &&
            (!status || (status === "owed" ? amountDue(i) > 0 : invoiceState(i) === status)),
        );
        const owed = shown.reduce((sum, i) => sum + amountDue(i), 0);
        return (
          <>
            <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
              <Select
                aria-label="Client"
                className="w-44"
                placeholder="Every client"
                options={clientNames}
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
              />
              <Select
                aria-label="Status"
                className="w-40"
                placeholder="Every status"
                options={{ owed: "Still owed", ...INVOICE_STATUSES }}
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              />
              <p className="ml-auto text-neutral-600">
                Still owed{" "}
                <span className="font-semibold text-neutral-900">{formatMoney(owed)}</span>
              </p>
            </div>
            <Card className="overflow-x-auto">
              {shown.length === 0 ? (
                <Empty>
                  {Object.keys(clientNames).length === 0
                    ? "Invoices belong to a client, so add a client first."
                    : all.length === 0
                      ? "No invoices yet."
                      : "No invoices match."}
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
                    {shown.map((i) => (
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

function Expenses({
  clientNames,
  member,
}: {
  clientNames: Record<string, string>;
  member: Member;
}) {
  const [editing, setEditing] = useState<Expense | null>(null);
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
                    <span className="sr-only">Change</span>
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
                    <td className="px-4 py-3">
                      <span className="flex flex-wrap justify-end gap-2">
                        <Button onClick={() => setEditing(e)}>Edit</Button>
                        <ConfirmButton
                          question="Delete?"
                          onConfirm={() => save.mutate({ run: () => remove("expenses", e.id) })}
                        >
                          Delete
                        </ConfirmButton>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {editing && (
            <ExpenseForm
              expense={editing}
              clientNames={clientNames}
              member={member}
              onClose={() => setEditing(null)}
            />
          )}
        </Card>
      )}
    </Loaded>
  );
}

function ExpenseForm({
  expense,
  clientNames,
  member,
  onClose,
}: {
  expense?: Expense;
  clientNames: Record<string, string>;
  member: Member;
  onClose: () => void;
}) {
  const save = useSave();
  const [form, setForm] = useState({
    description: expense?.description ?? "",
    category: expense?.category ?? "tools",
    amount: moneyInput(expense?.amount_paise ?? 0),
    spent_on: expense?.spent_on ?? today(),
    client_id: expense?.client_id ?? "",
  });
  const [error, setError] = useState("");
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm({ ...form, [key]: e.target.value });

  const submit = () => {
    const amount = parseMoney(form.amount);
    if (!amount) return setError("Enter an amount, like 1200.");
    save.mutate({
      run: async () => {
        const row = {
          description: form.description.trim(),
          category: form.category,
          amount_paise: amount,
          spent_on: form.spent_on,
          client_id: form.client_id || null,
        };
        if (expense) await update("expenses", expense.id, row);
        else await insert("expenses", { ...row, recorded_by: member.id });
        onClose();
      },
    });
  };

  return (
    <FormDialog
      title={expense ? "Edit expense" : "Add expense"}
      submit={expense ? "Save" : "Add expense"}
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
