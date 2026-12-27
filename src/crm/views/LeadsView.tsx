import { useState } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { insert, teamNames, useLeads, useSave, useTeam, type Lead } from "../data";
import { dayOf, formatDay, formatMoney, parseMoney, timeAgo, today } from "../format";
import { label, LEAD_SOURCES, LEAD_STAGES } from "../labels";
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
import LeadPanel from "./LeadPanel";
import { isOpenLead } from "./TodayView";

const STAGE_TONES: Record<string, Tone> = { new: "orange", won: "green", lost: "grey" };

export default function LeadsView({ id, open }: { id?: string; open: Open }) {
  const leads = useLeads();
  const names = teamNames(useTeam().data);
  const [stage, setStage] = useState("open");
  const [search, setSearch] = useState("");
  const [adding, setAdding] = useState(false);

  const matches = (l: Lead) => {
    if (stage === "open" ? !isOpenLead(l) : stage !== "all" && l.status !== stage) return false;
    const text = [l.name, l.email, l.phone, l.company, l.goal].join(" ").toLowerCase();
    return text.includes(search.trim().toLowerCase());
  };

  return (
    <>
      <PageHeader title="Leads">
        <input
          type="search"
          aria-label="Search leads"
          placeholder="Search"
          className={cn(inputClass, "w-44")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Select
          aria-label="Stage"
          className="w-40"
          options={{ open: "Open leads", all: "All leads", ...LEAD_STAGES }}
          value={stage}
          onChange={(e) => setStage(e.target.value)}
        />
        <Button look="primary" onClick={() => setAdding(true)}>
          <Plus className="h-4 w-4" aria-hidden /> Add lead
        </Button>
      </PageHeader>

      <Loaded query={leads}>
        {(all) => {
          const shown = all.filter(matches);
          const selected = all.find((l) => l.id === id);
          return (
            <>
              <Card className="overflow-x-auto">
                {shown.length === 0 ? (
                  <Empty>
                    {all.length === 0
                      ? "No leads yet. Website enquiries land here by themselves, or add one you met elsewhere."
                      : "No leads match."}
                  </Empty>
                ) : (
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-neutral-200 text-neutral-600">
                      <tr>
                        <th className="px-4 py-3 font-medium">Lead</th>
                        <th className="px-4 py-3 font-medium">Stage</th>
                        <th className="hidden px-4 py-3 font-medium sm:table-cell">Follow up</th>
                        <th className="hidden px-4 py-3 text-right font-medium md:table-cell">
                          Value
                        </th>
                        <th className="hidden px-4 py-3 font-medium lg:table-cell">Owner</th>
                        <th className="hidden px-4 py-3 font-medium lg:table-cell">Came in</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {shown.map((l) => {
                        const due = l.next_action_at && dayOf(l.next_action_at);
                        return (
                          <tr
                            key={l.id}
                            onClick={() => open(l.id)}
                            className="cursor-pointer hover:bg-neutral-50"
                          >
                            <td className="px-4 py-3">
                              <button
                                type="button"
                                className="cursor-pointer text-left font-medium hover:underline"
                              >
                                {l.name}
                              </button>
                              <div className="text-neutral-600">{l.company}</div>
                            </td>
                            <td className="px-4 py-3">
                              <Pill tone={STAGE_TONES[l.status] ?? "blue"}>
                                {label(LEAD_STAGES, l.status)}
                              </Pill>
                            </td>
                            <td
                              className={`hidden px-4 py-3 sm:table-cell ${due && due < today() && isOpenLead(l) ? "font-medium text-red-700" : ""}`}
                            >
                              {due ? formatDay(due) : "–"}
                            </td>
                            <td className="hidden px-4 py-3 text-right tabular-nums md:table-cell">
                              {l.estimated_value_paise ? formatMoney(l.estimated_value_paise) : "–"}
                            </td>
                            <td className="hidden px-4 py-3 lg:table-cell">
                              {l.assigned_to ? (names[l.assigned_to] ?? "–") : "–"}
                            </td>
                            <td className="hidden px-4 py-3 text-neutral-600 lg:table-cell">
                              {timeAgo(l.created_at)} · {label(LEAD_SOURCES, l.source)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </Card>
              {selected && <LeadPanel key={selected.id} lead={selected} open={open} />}
            </>
          );
        }}
      </Loaded>
      {adding && <AddLead onClose={() => setAdding(false)} open={open} />}
    </>
  );
}

function AddLead({ onClose, open }: { onClose: () => void; open: Open }) {
  const save = useSave();
  const [form, setForm] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    source: "referral",
    value: "",
    notes: "",
  });
  const [error, setError] = useState("");
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm({ ...form, [key]: e.target.value });

  const submit = () => {
    const value = form.value.trim() ? parseMoney(form.value) : 0;
    if (!form.email.trim() && !form.phone.trim()) {
      return setError("Add an email or a phone number so you can reach them.");
    }
    if (value === null) return setError("Enter the value as an amount, like 45000.");
    save.mutate({
      run: async () => {
        const lead = await insert("leads", {
          name: form.name.trim(),
          company: form.company.trim() || null,
          email: form.email.trim() || null,
          phone: form.phone.trim() || null,
          source: form.source,
          estimated_value_paise: value,
          notes: form.notes.trim(),
        });
        onClose();
        open(lead.id);
      },
      done: "Lead added",
    });
  };

  return (
    <FormDialog
      title="Add lead"
      submit="Add lead"
      busy={save.isPending}
      onSubmit={submit}
      onClose={onClose}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name">
          {(id) => (
            <input
              id={id}
              className={inputClass}
              required
              value={form.name}
              onChange={set("name")}
            />
          )}
        </Field>
        <Field label="Company">
          {(id) => (
            <input id={id} className={inputClass} value={form.company} onChange={set("company")} />
          )}
        </Field>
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
        <Field label="Where from">
          {(id) => (
            <Select id={id} options={LEAD_SOURCES} value={form.source} onChange={set("source")} />
          )}
        </Field>
        <Field label="Possible value (₹)">
          {(id) => (
            <input
              id={id}
              inputMode="decimal"
              className={inputClass}
              value={form.value}
              onChange={set("value")}
            />
          )}
        </Field>
      </div>
      <Field label="Notes">
        {(id) => (
          <textarea
            id={id}
            rows={3}
            className={inputClass}
            value={form.notes}
            onChange={set("notes")}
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
