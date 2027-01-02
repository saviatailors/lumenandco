import { useExpenses, useInvoices } from "../data";
import { dayOf, formatMoney } from "../format";
import { Card, Empty, Loaded } from "../ui";

type Month = { invoiced: number; received: number; spent: number };

const monthName = (month: string) =>
  new Date(`${month}-15T12:00:00`).toLocaleDateString("en-IN", { month: "long", year: "numeric" });

/** What was billed, what came in and what went out, newest month first. */
export default function MonthsTable() {
  const invoices = useInvoices();
  const expenses = useExpenses();

  return (
    <Loaded query={invoices}>
      {(allInvoices) => (
        <Loaded query={expenses}>
          {(allExpenses) => {
            const months: Record<string, Month> = {};
            const add = (day: string, kind: keyof Month, paise: number) => {
              const month = (months[day.slice(0, 7)] ??= { invoiced: 0, received: 0, spent: 0 });
              month[kind] += paise;
            };
            for (const i of allInvoices) {
              if (i.status !== "draft" && i.status !== "void") {
                add(i.issue_date, "invoiced", i.total_paise ?? 0);
              }
              for (const p of i.payments) add(dayOf(p.paid_at), "received", p.amount_paise);
            }
            for (const e of allExpenses) add(e.spent_on, "spent", e.amount_paise);
            const rows = Object.entries(months).sort(([a], [b]) => b.localeCompare(a));

            return (
              <Card className="overflow-x-auto">
                {rows.length === 0 ? (
                  <Empty>Nothing invoiced, received or spent yet.</Empty>
                ) : (
                  <table className="w-full text-right text-sm tabular-nums">
                    <thead className="border-b border-neutral-200 text-neutral-600">
                      <tr>
                        <th className="px-4 py-3 text-left font-medium">Month</th>
                        <th className="px-4 py-3 font-medium">Invoiced</th>
                        <th className="px-4 py-3 font-medium">Received</th>
                        <th className="px-4 py-3 font-medium">Spent</th>
                        <th className="px-4 py-3 font-medium">Left over</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {rows.map(([month, m]) => (
                        <tr key={month}>
                          <td className="whitespace-nowrap px-4 py-3 text-left font-medium">
                            {monthName(month)}
                          </td>
                          <td className="px-4 py-3">{formatMoney(m.invoiced)}</td>
                          <td className="px-4 py-3">{formatMoney(m.received)}</td>
                          <td className="px-4 py-3">{formatMoney(m.spent)}</td>
                          <td
                            className={`px-4 py-3 font-medium ${m.received < m.spent ? "text-red-700" : ""}`}
                          >
                            {formatMoney(m.received - m.spent)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </Card>
            );
          }}
        </Loaded>
      )}
    </Loaded>
  );
}
