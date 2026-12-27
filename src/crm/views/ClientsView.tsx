import { useState } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { insert, remove, useClients, useSave, type Client } from "../data";
import { formatMoney } from "../format";
import { CLIENT_STATUSES, label } from "../labels";
import type { Open } from "../search";
import {
  Button,
  Card,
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
import { isAdmin, type Member } from "../useTeamSession";
import ClientPanel from "./ClientPanel";
import { monthlyRevenue } from "./TodayView";

const TONES: Record<string, Tone> = { active: "green", onboarding: "orange", prospect: "blue" };

export const primaryContact = (c: Client) =>
  c.client_contacts.find((p) => p.is_primary) ?? c.client_contacts[0];

export default function ClientsView({
  id,
  open,
  member,
}: {
  id?: string;
  open: Open;
  member: Member;
}) {
  const clients = useClients();
  const [status, setStatus] = useState("current");
  const [search, setSearch] = useState("");
  const [adding, setAdding] = useState(false);

  const matches = (c: Client) => {
    if (status === "current" ? c.status === "churned" : status !== "all" && c.status !== status) {
      return false;
    }
    const people = c.client_contacts.map((p) => `${p.full_name} ${p.email} ${p.phone}`);
    return [c.company_name, c.city, c.industry, ...people]
      .join(" ")
      .toLowerCase()
      .includes(search.trim().toLowerCase());
  };

  return (
    <>
      <PageHeader title="Clients">
        <input
          type="search"
          aria-label="Search clients"
          placeholder="Search"
          className={cn(inputClass, "w-44")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Select
          aria-label="Status"
          className="w-40"
          options={{ current: "Current clients", all: "All clients", ...CLIENT_STATUSES }}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        />
        <Button look="primary" onClick={() => setAdding(true)}>
          <Plus className="h-4 w-4" aria-hidden /> Add client
        </Button>
      </PageHeader>

      <Loaded query={clients}>
        {(all) => {
          const shown = all.filter(matches);
          const selected = all.find((c) => c.id === id);
          return (
            <>
              <Card className="overflow-x-auto">
                {shown.length === 0 ? (
                  <Empty>
                    {all.length === 0
                      ? "No clients yet. Open a lead and choose Make client, or add one here."
                      : "No clients match."}
                  </Empty>
                ) : (
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-neutral-200 text-neutral-600">
                      <tr>
                        <th className="px-4 py-3 font-medium">Client</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="hidden px-4 py-3 font-medium sm:table-cell">Contact</th>
                        {isAdmin(member) && (
                          <th className="px-4 py-3 text-right font-medium">Monthly</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {shown.map((c) => {
                        const contact = primaryContact(c);
                        const monthly = monthlyRevenue([c]);
                        return (
                          <tr
                            key={c.id}
                            onClick={() => open(c.id)}
                            className="cursor-pointer hover:bg-neutral-50"
                          >
                            <td className="px-4 py-3">
                              <button
                                type="button"
                                className="cursor-pointer text-left font-medium hover:underline"
                              >
                                {c.company_name}
                              </button>
                              <div className="text-neutral-600">
                                {[c.industry, c.city].filter(Boolean).join(" · ")}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <Pill tone={TONES[c.status]}>{label(CLIENT_STATUSES, c.status)}</Pill>
                            </td>
                            <td className="hidden px-4 py-3 sm:table-cell">
                              {contact?.full_name ?? "–"}
                              <div className="text-neutral-600">
                                {contact?.email || contact?.phone}
                              </div>
                            </td>
                            {isAdmin(member) && (
                              <td className="px-4 py-3 text-right tabular-nums">
                                {monthly ? formatMoney(monthly) : "–"}
                              </td>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </Card>
              {selected && (
                <ClientPanel key={selected.id} client={selected} open={open} member={member} />
              )}
            </>
          );
        }}
      </Loaded>
      {adding && <AddClient onClose={() => setAdding(false)} open={open} />}
    </>
  );
}

function AddClient({ onClose, open }: { onClose: () => void; open: Open }) {
  const save = useSave();
  const [form, setForm] = useState({ company: "", contact: "", email: "", phone: "" });
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm({ ...form, [key]: e.target.value });

  return (
    <FormDialog
      title="Add client"
      submit="Add client"
      busy={save.isPending}
      onClose={onClose}
      onSubmit={() =>
        save.mutate({
          run: async () => {
            const client = await insert("clients", { company_name: form.company.trim() });
            try {
              await insert("client_contacts", {
                client_id: client.id,
                full_name: form.contact.trim(),
                email: form.email.trim() || null,
                phone: form.phone.trim(),
                is_primary: true,
              });
            } catch (err) {
              // Don't leave a half-made client behind; the form is still open to retry.
              await remove("clients", client.id);
              throw err;
            }
            onClose();
            open(client.id);
          },
          done: "Client added",
        })
      }
    >
      <Field label="Company">
        {(id) => (
          <input
            id={id}
            className={inputClass}
            required
            value={form.company}
            onChange={set("company")}
          />
        )}
      </Field>
      <Field label="Main contact">
        {(id) => (
          <input
            id={id}
            className={inputClass}
            required
            value={form.contact}
            onChange={set("contact")}
          />
        )}
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Email">
          {(id) => (
            <input
              id={id}
              type="email"
              className={inputClass}
              value={form.email}
              onChange={set("email")}
            />
          )}
        </Field>
        <Field label="Phone">
          {(id) => (
            <input
              id={id}
              type="tel"
              className={inputClass}
              value={form.phone}
              onChange={set("phone")}
            />
          )}
        </Field>
      </div>
    </FormDialog>
  );
}
