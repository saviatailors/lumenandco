import { useState } from "react";
import { Mail, Printer } from "lucide-react";
import { insert, remove, update, useBusiness, useClients, useSave, type Invoice } from "../data";
import { dayToTimestamp, formatDay, formatMoney, moneyInput, parseMoney, today } from "../format";
import { INVOICE_STATUSES, label, PAYMENT_METHODS } from "../labels";
import { amountDue, invoiceState } from "../money";
import EmailDialog from "../EmailDialog";
import { printInvoice } from "../printInvoice";
import type { Open } from "../search";
import {
  Button,
  ConfirmButton,
  Field,
  FormDialog,
  inputClass,
  Panel,
  Section,
  Select,
} from "../ui";
import type { Member } from "../useTeamSession";
import { primaryContact } from "./ClientsView";
import InvoiceForm from "./InvoiceForm";

export default function InvoicePanel({
  invoice,
  open,
  member,
}: {
  invoice: Invoice;
  open: Open;
  member: Member;
}) {
  const save = useSave();
  const client = useClients().data?.find((c) => c.id === invoice.client_id);
  const [paying, setPaying] = useState(false);
  const [editing, setEditing] = useState(false);
  const [emailing, setEmailing] = useState(false);
  const business = useBusiness().data;
  const due = amountDue(invoice);
  const contact = client && primaryContact(client);
  const draft = invoice.status === "draft";

  return (
    <Panel
      title={invoice.invoice_number}
      subtitle={`${client?.company_name ?? ""} · ${label(INVOICE_STATUSES, invoiceState(invoice))}`}
      onClose={() => open()}
    >
      <div className="my-4 flex flex-wrap gap-2">
        {contact?.email && invoice.status !== "void" && (
          <Button look={draft ? "primary" : "plain"} onClick={() => setEmailing(true)}>
            <Mail className="h-4 w-4" aria-hidden /> Email to client
          </Button>
        )}
        {draft && <Button onClick={() => setEditing(true)}>Edit</Button>}
        {draft && (
          <Button
            onClick={() =>
              save.mutate({ run: () => update("invoices", invoice.id, { status: "sent" }) })
            }
          >
            Mark as sent
          </Button>
        )}
        {due > 0 && (
          <Button look="primary" onClick={() => setPaying(true)}>
            Record payment
          </Button>
        )}
        <Button
          disabled={!client || !business}
          onClick={() => client && business && printInvoice(invoice, client, business)}
        >
          <Printer className="h-4 w-4" aria-hidden /> Print or save as PDF
        </Button>
      </div>

      <Section title="Lines">
        <table className="w-full text-sm">
          <tbody className="divide-y divide-neutral-200">
            {[...invoice.invoice_items]
              .sort((a, b) => a.sort_order - b.sort_order)
              .map((item) => (
                <tr key={item.id}>
                  <td className="py-2 pr-3">
                    {item.description}
                    {item.quantity !== 1 && (
                      <span className="text-neutral-600">
                        {" "}
                        {item.quantity} × {formatMoney(item.unit_price_paise)}
                      </span>
                    )}
                  </td>
                  <td className="py-2 text-right tabular-nums">
                    {formatMoney(item.amount_paise ?? 0)}
                  </td>
                </tr>
              ))}
            {invoice.tax_paise > 0 && (
              <tr>
                <td className="py-2">GST</td>
                <td className="py-2 text-right tabular-nums">{formatMoney(invoice.tax_paise)}</td>
              </tr>
            )}
            <tr className="font-semibold">
              <td className="py-2">Total</td>
              <td className="py-2 text-right tabular-nums">
                {formatMoney(invoice.total_paise ?? 0)}
              </td>
            </tr>
          </tbody>
        </table>
        <p className="mt-3 text-sm text-neutral-600">
          Dated {formatDay(invoice.issue_date)}, due {formatDay(invoice.due_date)}.
        </p>
        {invoice.notes && <p className="mt-2 whitespace-pre-wrap text-sm">{invoice.notes}</p>}
      </Section>

      {invoice.payments.length > 0 && (
        <Section title="Payments">
          <ul className="divide-y divide-neutral-200 text-sm">
            {invoice.payments.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span>
                  {formatMoney(p.amount_paise)}
                  <span className="text-neutral-600">
                    {" "}
                    {[label(PAYMENT_METHODS, p.method), formatDay(p.paid_at), p.reference]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </span>
                <ConfirmButton
                  question="Remove this payment?"
                  onConfirm={() => save.mutate({ run: () => remove("payments", p.id) })}
                >
                  Remove
                </ConfirmButton>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {invoice.payments.length === 0 && invoice.status !== "void" && (
        <Section title={invoice.status === "draft" ? "Delete" : "Cancel"}>
          {invoice.status === "draft" ? (
            <ConfirmButton
              question="Delete this draft for good?"
              onConfirm={() =>
                save.mutate({
                  run: async () => {
                    await remove("invoices", invoice.id);
                    open();
                  },
                })
              }
            >
              Delete draft
            </ConfirmButton>
          ) : (
            <ConfirmButton
              question="Mark it void? The client will owe nothing on it."
              onConfirm={() =>
                save.mutate({ run: () => update("invoices", invoice.id, { status: "void" }) })
              }
            >
              Mark as void
            </ConfirmButton>
          )}
        </Section>
      )}

      {editing && client && (
        <InvoiceForm
          invoice={invoice}
          clientNames={{ [client.id]: client.company_name }}
          open={open}
          onClose={() => setEditing(false)}
        />
      )}
      {emailing && client && contact?.email && (
        <EmailDialog
          to={contact.email}
          greeting={contact.full_name.split(" ")[0]}
          draft={{
            subject: `Invoice ${invoice.invoice_number} from ${business?.name ?? "Lumen & Co"}`,
            body: [
              `Your invoice ${invoice.invoice_number} for ${formatMoney(invoice.total_paise ?? 0)} is ready. ${
                draft || due === invoice.total_paise
                  ? `It's due on ${formatDay(invoice.due_date)}.`
                  : due > 0
                    ? `${formatMoney(due)} is still to pay, due on ${formatDay(invoice.due_date)}.`
                    : "It's fully paid. Thank you."
              }`,
              contact.portal_access &&
                "You can see and print it in your client portal: https://www.lumenandco.in/client/",
              (draft || due > 0) &&
                business?.payment_details &&
                `How to pay:\n${business.payment_details}`,
              "Thank you.",
            ]
              .filter(Boolean)
              .join("\n\n"),
          }}
          onClose={() => setEmailing(false)}
          onSent={async (subject, body) => {
            if (draft) await update("invoices", invoice.id, { status: "sent" });
            await insert("activities", {
              client_id: client.id,
              channel: "email",
              summary: `${subject}\n${body}`,
              actor_id: member.id,
            });
          }}
        />
      )}
      {paying && (
        <PaymentForm
          invoiceId={invoice.id}
          due={due}
          member={member}
          onClose={() => setPaying(false)}
        />
      )}
    </Panel>
  );
}

function PaymentForm({
  invoiceId,
  due,
  member,
  onClose,
}: {
  invoiceId: string;
  due: number;
  member: Member;
  onClose: () => void;
}) {
  const save = useSave();
  const [amount, setAmount] = useState(moneyInput(due));
  const [method, setMethod] = useState("bank_transfer");
  const [paidOn, setPaidOn] = useState(today());
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");

  const submit = () => {
    const paise = parseMoney(amount);
    if (!paise) return setError("Enter an amount, like 45000.");
    if (paise > due) return setError(`Only ${formatMoney(due)} is still owed on this invoice.`);
    save.mutate({
      run: async () => {
        await insert("payments", {
          invoice_id: invoiceId,
          amount_paise: paise,
          method,
          paid_at: dayToTimestamp(paidOn),
          reference: reference.trim(),
          recorded_by: member.id,
        });
        onClose();
      },
      done: "Payment recorded",
    });
  };

  return (
    <FormDialog
      title="Record payment"
      submit="Record payment"
      busy={save.isPending}
      onSubmit={submit}
      onClose={onClose}
    >
      <Field label="Amount (₹)">
        {(id) => (
          <input
            id={id}
            inputMode="decimal"
            required
            className={inputClass}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        )}
      </Field>
      <Field label="How">
        {(id) => (
          <Select
            id={id}
            options={PAYMENT_METHODS}
            value={method}
            onChange={(e) => setMethod(e.target.value)}
          />
        )}
      </Field>
      <Field label="Received on">
        {(id) => (
          <input
            id={id}
            type="date"
            required
            className={inputClass}
            value={paidOn}
            onChange={(e) => setPaidOn(e.target.value)}
          />
        )}
      </Field>
      <Field label="Reference">
        {(id) => (
          <input
            id={id}
            className={inputClass}
            value={reference}
            onChange={(e) => setReference(e.target.value)}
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
