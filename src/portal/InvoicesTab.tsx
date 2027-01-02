import { Printer } from "lucide-react";
import { useBusiness } from "@/crm/data";
import { formatDay, formatMoney } from "@/crm/format";
import { amountDue, invoiceState } from "@/crm/money";
import { printInvoice } from "@/crm/printInvoice";
import { Button, Card, Empty, Loaded, Pill, type Tone } from "@/crm/ui";
import { usePortalInvoices, type Company } from "./data";

const STATUS: Record<string, [string, Tone]> = {
  sent: ["To pay", "blue"],
  partially_paid: ["Part paid", "orange"],
  overdue: ["Overdue", "red"],
  paid: ["Paid", "green"],
  void: ["Cancelled", "grey"],
};

export default function InvoicesTab({ company }: { company: Company }) {
  const invoices = usePortalInvoices(company.id);
  const business = useBusiness().data;
  return (
    <Loaded query={invoices}>
      {(all) => (
        <>
          <h1 className="mb-3 text-xl font-semibold tracking-tight">Invoices</h1>
          <Card>
            {all.length === 0 ? (
              <Empty>No invoices yet.</Empty>
            ) : (
              <ul className="divide-y divide-neutral-200 text-sm">
                {all.map((i) => {
                  const [text, tone] = STATUS[invoiceState(i)];
                  const due = amountDue(i);
                  return (
                    <li key={i.id} className="flex flex-wrap items-center gap-3 p-4">
                      <div className="min-w-0 flex-1">
                        <p className="font-medium">{i.invoice_number}</p>
                        <p className="text-neutral-600">Due {formatDay(i.due_date)}</p>
                      </div>
                      <Pill tone={tone}>{text}</Pill>
                      <div className="text-right tabular-nums">
                        <p className="font-medium">{formatMoney(i.total_paise ?? 0)}</p>
                        {due > 0 && due !== i.total_paise && (
                          <p className="text-neutral-600">{formatMoney(due)} left</p>
                        )}
                      </div>
                      <Button
                        disabled={!business}
                        onClick={() => business && printInvoice(i, company, business)}
                      >
                        <Printer className="h-4 w-4" aria-hidden /> Print or PDF
                      </Button>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
          {business?.payment_details && all.some((i) => amountDue(i) > 0) && (
            <Card className="mt-4 p-4 text-sm">
              <h2 className="font-semibold">How to pay</h2>
              <p className="mt-1 whitespace-pre-wrap">{business.payment_details}</p>
            </Card>
          )}
        </>
      )}
    </Loaded>
  );
}
