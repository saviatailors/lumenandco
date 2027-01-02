import type { Business, Client, Invoice } from "./data";
import { formatDay, formatMoney } from "./format";
import { paidSoFar } from "./money";

const escape = (text: string) =>
  text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`).replace(/\n/g, "<br>");

/** Opens the browser's print window, where it can also be saved as a PDF. */
export function printInvoice(
  invoice: Invoice,
  client: Pick<Client, "company_name" | "billing_address" | "gstin">,
  business: Business,
) {
  const row = (name: string, paise: number, bold = false) =>
    `<tr${bold ? ' class="bold"' : ""}><td colspan="3">${name}</td><td>${formatMoney(paise)}</td></tr>`;
  const paid = paidSoFar(invoice);
  const owing = invoice.status !== "void" && paid < (invoice.total_paise ?? 0);
  const title = business.gstin && invoice.tax_paise ? "Tax invoice" : "Invoice";
  const from = [
    business.address,
    business.gstin && `GSTIN ${business.gstin}`,
    business.email,
    business.phone,
    "www.lumenandco.in",
  ]
    .filter(Boolean)
    .map((text) => `<p>${escape(text)}</p>`)
    .join("");
  const lines = [...invoice.invoice_items]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map(
      (i) =>
        `<tr><td>${escape(i.description)}</td><td>${i.quantity}</td><td>${formatMoney(i.unit_price_paise)}</td><td>${formatMoney(i.amount_paise ?? 0)}</td></tr>`,
    )
    .join("");

  const frame = document.createElement("iframe");
  frame.style.cssText = "position:fixed;width:0;height:0;border:0";
  frame.srcdoc = `<!doctype html><title>${escape(invoice.invoice_number)}</title><style>
body{font:14px/1.5 Arial,sans-serif;color:#171717;margin:40px}
h1{font-size:26px;margin:0}header{display:flex;justify-content:space-between;margin-bottom:36px}
.from{text-align:right}header p,.to p{margin:2px 0}table{width:100%;border-collapse:collapse;margin:28px 0}
th,td{padding:9px 6px;border-bottom:1px solid #d4d4d4;text-align:right}
th:first-child,td:first-child{text-align:left}.bold{font-weight:700}
</style><header><div><h1>${title}</h1><p>${escape(invoice.invoice_number)}</p><p>Dated ${formatDay(invoice.issue_date)}</p><p>Due ${formatDay(invoice.due_date)}</p></div>
<div class="from"><p><strong>${escape(business.name)}</strong></p>${from}</div></header>
<div class="to"><p><strong>${escape(client.company_name)}</strong></p><p>${escape(client.billing_address)}</p>${client.gstin ? `<p>GSTIN ${escape(client.gstin)}</p>` : ""}</div>
<table><thead><tr><th>Description</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead><tbody>${lines}
${invoice.tax_paise ? row("GST", invoice.tax_paise) : ""}${row("Total", invoice.total_paise ?? 0, true)}
${paid ? row("Paid", paid) + row("Still to pay", (invoice.total_paise ?? 0) - paid, true) : ""}</tbody></table>
<p>${escape(invoice.notes)}</p>
${owing && business.payment_details ? `<p><strong>How to pay</strong><br>${escape(business.payment_details)}</p>` : ""}`;
  frame.onload = () => {
    frame.contentWindow!.onafterprint = () => frame.remove();
    frame.contentWindow!.print();
  };
  document.body.append(frame);
}
