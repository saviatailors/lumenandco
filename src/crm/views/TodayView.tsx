import type { ReactNode } from "react";
import {
  useChatChannels,
  useClients,
  useInvoices,
  useLeads,
  useTasks,
  type Client,
  type Invoice,
  type Lead,
} from "../data";
import { dayOf, daysFromToday, formatDay, formatMoney, timeAgo, today } from "../format";
import { FINISHED_TASKS } from "../labels";
import type { Open } from "../search";
import { Card, Empty, Loaded, PageHeader } from "../ui";
import { amountDue, invoiceState } from "../money";

export const isOpenLead = (l: Lead) => l.status !== "won" && l.status !== "lost";

/** What active retainers bring in each month. One-off work isn't counted. */
export const monthlyRevenue = (clients: Client[]) =>
  clients
    .flatMap((c) => c.contracts)
    .filter((c) => c.status === "active" && c.billing_cycle !== "one_off")
    .reduce((sum, c) => sum + c.monthly_value_paise, 0);

export default function TodayView({ open }: { open: Open }) {
  const leads = useLeads();
  const clients = useClients();
  const tasks = useTasks();
  const invoices = useInvoices();
  const clientName = (id: string) => clients.data?.find((c) => c.id === id)?.company_name ?? "";
  const unread = useChatChannels().data?.filter((c) => c.unread > 0) ?? [];
  const changes = tasks.data?.filter((t) => t.status === "changes_requested") ?? [];
  const renewals = (clients.data ?? [])
    .flatMap((c) => c.contracts)
    .filter(
      (c) =>
        ["active", "pending_renewal"].includes(c.status) &&
        c.renewal_date &&
        c.renewal_date <= daysFromToday(30),
    )
    .sort((a, b) => a.renewal_date!.localeCompare(b.renewal_date!));

  return (
    <>
      <PageHeader title="Today" />
      <dl className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Total name="Open leads" value={leads.data?.filter(isOpenLead).length} />
        <Total
          name="Possible value of open leads"
          value={
            leads.data &&
            formatMoney(
              leads.data.filter(isOpenLead).reduce((s, l) => s + l.estimated_value_paise, 0),
            )
          }
        />
        <Total
          name="Monthly retainers"
          value={clients.data && formatMoney(monthlyRevenue(clients.data))}
        />
        <Total
          name="Waiting to be paid"
          value={invoices.data && formatMoney(invoices.data.reduce((s, i) => s + amountDue(i), 0))}
        />
      </dl>

      <div className="grid gap-6 lg:grid-cols-2">
        <Group title="New enquiries to answer">
          <Loaded query={leads}>
            {(all) => (
              <Rows
                empty="No new enquiries. They appear here as soon as someone sends the website form."
                rows={all
                  .filter((l) => l.status === "new")
                  .map((l) => ({
                    id: l.id,
                    main: l.name,
                    sub: [l.company, l.goal].filter(Boolean).join(" · "),
                    end: timeAgo(l.created_at),
                    onClick: () => open(l.id, "leads"),
                  }))}
              />
            )}
          </Loaded>
        </Group>

        <Group title="Follow-ups due">
          <Loaded query={leads}>
            {(all) => (
              <Rows
                empty="No follow-ups due today."
                rows={all
                  .filter(
                    (l) => isOpenLead(l) && l.next_action_at && dayOf(l.next_action_at) <= today(),
                  )
                  .sort((a, b) => a.next_action_at!.localeCompare(b.next_action_at!))
                  .map((l) => ({
                    id: l.id,
                    main: l.name,
                    sub: l.company ?? "",
                    end: dueText(dayOf(l.next_action_at!)),
                    late: dayOf(l.next_action_at!) < today(),
                    onClick: () => open(l.id, "leads"),
                  }))}
              />
            )}
          </Loaded>
        </Group>

        <Group title="Waiting for your approval">
          <Loaded query={tasks}>
            {(all) => (
              <Rows
                empty="No work to approve."
                rows={all
                  .filter((t) => t.status === "internal_review")
                  .map((t) => ({
                    id: t.id,
                    main: t.title,
                    sub: clientName(t.client_id),
                    end: timeAgo(t.updated_at),
                    onClick: () => open(t.id, "work"),
                  }))}
              />
            )}
          </Loaded>
        </Group>

        <Group title="Work due">
          <Loaded query={tasks}>
            {(all) => (
              <Rows
                empty="Nothing due today."
                rows={all
                  .filter(
                    (t) =>
                      t.due_date && t.due_date <= today() && !FINISHED_TASKS.includes(t.status),
                  )
                  .map((t) => ({
                    id: t.id,
                    main: t.title,
                    sub: clientName(t.client_id),
                    end: dueText(t.due_date!),
                    late: t.due_date! < today(),
                    onClick: () => open(t.id, "work"),
                  }))}
              />
            )}
          </Loaded>
        </Group>

        <Group title="Overdue invoices">
          <Loaded query={invoices}>
            {(all: Invoice[]) => (
              <Rows
                empty="No overdue invoices."
                rows={all
                  .filter((i) => invoiceState(i) === "overdue")
                  .map((i) => ({
                    id: i.id,
                    main: clientName(i.client_id),
                    sub: `${i.invoice_number} · due ${formatDay(i.due_date)}`,
                    end: formatMoney(amountDue(i)),
                    late: true,
                    onClick: () => open(i.id, "money"),
                  }))}
              />
            )}
          </Loaded>
        </Group>

        {changes.length > 0 && (
          <Group title="Changes asked for">
            <Rows
              empty=""
              rows={changes.map((t) => ({
                id: t.id,
                main: t.title,
                sub: [clientName(t.client_id), t.client_feedback].filter(Boolean).join(" · "),
                end: timeAgo(t.updated_at),
                onClick: () => open(t.id, "work"),
              }))}
            />
          </Group>
        )}

        {unread.length > 0 && (
          <Group title="Unread messages">
            <Rows
              empty=""
              rows={unread.map((c) => ({
                id: c.channel,
                main: c.channel === "team" ? "Team" : clientName(c.channel),
                sub: `${c.unread} unread`,
                end: timeAgo(c.last_at),
                onClick: () => open(c.channel, "chat"),
              }))}
            />
          </Group>
        )}

        {renewals.length > 0 && (
          <Group title="Contracts to renew">
            <Rows
              empty=""
              rows={renewals.map((c) => ({
                id: c.id,
                main: clientName(c.client_id),
                sub: c.package_name,
                end: dueText(c.renewal_date!),
                late: c.renewal_date! < today(),
                onClick: () => open(c.client_id, "clients"),
              }))}
            />
          </Group>
        )}
      </div>
    </>
  );
}

const dueText = (day: string) => (day === today() ? "Today" : formatDay(day));

function Total({ name, value }: { name: string; value: string | number | undefined }) {
  return (
    <Card className="flex flex-col-reverse justify-end p-4">
      <dt className="text-sm text-neutral-600">{name}</dt>
      <dd className="text-xl font-semibold tabular-nums tracking-tight sm:text-2xl">
        {value ?? "–"}
      </dd>
    </Card>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 text-base font-semibold">{title}</h2>
      {children}
    </section>
  );
}

type RowItem = {
  id: string;
  main: string;
  sub: string;
  end: string;
  late?: boolean;
  onClick: () => void;
};

function Rows({ rows, empty }: { rows: RowItem[]; empty: string }) {
  return (
    <Card>
      {rows.length === 0 ? (
        <Empty>{empty}</Empty>
      ) : (
        <ul className="divide-y divide-neutral-200">
          {rows.map((r) => (
            <li key={r.id}>
              <button
                type="button"
                onClick={r.onClick}
                className="flex w-full cursor-pointer items-center justify-between gap-4 px-4 py-3 text-left text-sm hover:bg-neutral-50 focus-visible:bg-orange-50 focus-visible:outline-none"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{r.main}</span>
                  {r.sub && <span className="block truncate text-neutral-600">{r.sub}</span>}
                </span>
                <span
                  className={`shrink-0 tabular-nums ${r.late ? "font-medium text-red-700" : "text-neutral-600"}`}
                >
                  {r.end}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
