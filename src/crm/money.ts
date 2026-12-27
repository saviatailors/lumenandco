import type { Invoice } from "./data";
import { today } from "./format";

export const paidSoFar = (i: Invoice) => i.payments.reduce((sum, p) => sum + p.amount_paise, 0);

/** What the client still owes. Drafts and void invoices owe nothing. */
export const amountDue = (i: Invoice) =>
  i.status === "draft" || i.status === "void"
    ? 0
    : Math.max(0, (i.total_paise ?? 0) - paidSoFar(i));

/** The stored status, except that an unpaid invoice past its date is overdue. */
export const invoiceState = (i: Invoice) =>
  amountDue(i) > 0 && i.due_date < today() ? "overdue" : i.status;
