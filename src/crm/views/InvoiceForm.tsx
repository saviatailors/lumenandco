import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  createInvoice,
  updateInvoice,
  useBusiness,
  useSave,
  useServices,
  type Invoice,
} from "../data";
import { daysFromToday, formatMoney, moneyInput, parseMoney, today } from "../format";
import type { Open } from "../search";
import { Button, Field, FormDialog, inputClass, Select } from "../ui";

type Line = { description: string; quantity: string; price: string };
const EMPTY_LINE: Line = { description: "", quantity: "1", price: "" };

/** What a new invoice starts with when it's made from a client or contract. */
export type InvoiceStart = {
  clientId: string;
  contractId?: string;
  description?: string;
  pricePaise?: number;
};

const linesOf = (invoice: Invoice): Line[] =>
  [...invoice.invoice_items]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((i) => ({
      description: i.description,
      quantity: String(i.quantity),
      price: String(i.unit_price_paise / 100),
    }));

const taxPercentOf = (i: Invoice) =>
  i.subtotal_paise ? Math.round((i.tax_paise / i.subtotal_paise) * 10_000) / 100 : 0;

/** Writes a new draft, or changes one that hasn't been sent. */
export default function InvoiceForm({
  clientNames,
  invoice,
  start,
  open,
  onClose,
}: {
  clientNames: Record<string, string>;
  invoice?: Invoice;
  start?: InvoiceStart;
  open: Open;
  onClose: () => void;
}) {
  const save = useSave();
  const services = useServices().data?.filter((s) => s.is_active) ?? [];
  const business = useBusiness().data;
  const [clientId, setClientId] = useState(invoice?.client_id ?? start?.clientId ?? "");
  const [issueDate, setIssueDate] = useState(invoice?.issue_date ?? today());
  const [dueDate, setDueDate] = useState(invoice?.due_date ?? daysFromToday(15));
  const [typedTax, setTax] = useState(invoice && String(taxPercentOf(invoice)));
  const tax = typedTax ?? String(business?.gst_percent ?? 0);
  const [notes, setNotes] = useState(invoice?.notes ?? "");
  const [lines, setLines] = useState<Line[]>(() =>
    invoice
      ? linesOf(invoice)
      : [
          {
            ...EMPTY_LINE,
            description: start?.description ?? "",
            price: moneyInput(start?.pricePaise ?? 0),
          },
        ],
  );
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
    const draft = {
      issueDate,
      dueDate,
      taxPercent: Number(tax) || 0,
      notes: notes.trim(),
      items,
    };
    save.mutate({
      run: async () => {
        if (invoice) {
          await updateInvoice(invoice.id, draft);
          return onClose();
        }
        const id = await createInvoice({ ...draft, clientId, contractId: start?.contractId });
        onClose();
        open(id, "money");
      },
      done: "Invoice saved as a draft",
    });
  };

  return (
    <FormDialog
      wide
      title={invoice ? `Edit ${invoice.invoice_number}` : "New invoice"}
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
              disabled={!!invoice}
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
        <Field
          label="GST (%)"
          hint="Set your usual rate under Settings. Use 0 if you aren't registered."
        >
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
      <Field label="Note on the invoice" hint="How to pay is added from Settings.">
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
