import { useState } from "react";
import { Mail, MessageCircle, Phone, Trash2 } from "lucide-react";
import { useToast } from "@/app/components/ui/Toast";
import {
  convertLead,
  insert,
  remove,
  teamNames,
  update,
  useLeadEvents,
  useLeadTasks,
  useSave,
  useTeam,
  type Lead,
  type Patch,
} from "../data";
import {
  dayOf,
  daysFromToday,
  dayToTimestamp,
  formatDateTime,
  moneyInput,
  parseMoney,
  websiteLink,
  whatsappLink,
} from "../format";
import { CONTACT_CHANNELS, label, LEAD_SOURCES, LEAD_STAGES } from "../labels";
import type { Open } from "../search";
import {
  AutoSaveInput,
  Button,
  buttonClass,
  ConfirmButton,
  Field,
  inputClass,
  Panel,
  Section,
  Select,
} from "../ui";
import EmailDialog from "../EmailDialog";
import LogForm from "./LogForm";

export default function LeadPanel({ lead, open }: { lead: Lead; open: Open }) {
  const save = useSave();
  const toast = useToast();
  const team = useTeam();
  const [emailing, setEmailing] = useState(false);
  const patch = (changes: Patch<"leads">, done?: string) =>
    save.mutate({ run: () => update("leads", lead.id, changes), done });
  const log = (kind: string, detail: string) =>
    insert("lead_events", { lead_id: lead.id, kind, detail });
  /** Reaching out to a new lead moves it on, so "New" always means unanswered. */
  const markContacted = async () => {
    if (lead.status === "new") await update("leads", lead.id, { status: "contacted" });
  };
  const chat = lead.phone ? whatsappLink(lead.phone) : null;

  return (
    <Panel
      title={lead.name}
      subtitle={[
        lead.company,
        `${label(LEAD_SOURCES, lead.source)}, ${formatDateTime(lead.created_at)}`,
      ]
        .filter(Boolean)
        .join(" · ")}
      onClose={() => open()}
    >
      <div className="my-4 flex flex-wrap gap-2">
        {lead.email && (
          <Button look="primary" onClick={() => setEmailing(true)}>
            <Mail className="h-4 w-4" aria-hidden /> Email
          </Button>
        )}
        {chat && (
          <a className={buttonClass()} href={chat} target="_blank" rel="noreferrer">
            <MessageCircle className="h-4 w-4" aria-hidden /> WhatsApp
          </a>
        )}
        {lead.phone && (
          <a className={buttonClass()} href={`tel:${lead.phone}`}>
            <Phone className="h-4 w-4" aria-hidden /> Call
          </a>
        )}
        {lead.converted_client_id ? (
          <Button onClick={() => open(lead.converted_client_id!, "clients")}>Open client</Button>
        ) : (
          <Button
            disabled={save.isPending}
            onClick={() =>
              save.mutate({
                run: async () => open(await convertLead(lead.id), "clients"),
                done: `${lead.company || lead.name} is now a client`,
              })
            }
          >
            Make client
          </Button>
        )}
      </div>

      <Section title="Pipeline">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Stage">
            {(id) => (
              <Select
                id={id}
                options={LEAD_STAGES}
                value={lead.status}
                onChange={(e) => patch({ status: e.target.value })}
              />
            )}
          </Field>
          <Field label="Owner">
            {(id) => (
              <Select
                id={id}
                placeholder="Nobody yet"
                options={teamNames(team.data)}
                value={lead.assigned_to ?? ""}
                onChange={(e) => patch({ assigned_to: e.target.value || null })}
              />
            )}
          </Field>
          <div>
            <Field label="Follow up on">
              {(id) => (
                <input
                  id={id}
                  type="date"
                  className={inputClass}
                  value={lead.next_action_at ? dayOf(lead.next_action_at) : ""}
                  onChange={(e) =>
                    patch({
                      next_action_at: e.target.value ? dayToTimestamp(e.target.value) : null,
                    })
                  }
                />
              )}
            </Field>
            <div className="mt-1 flex gap-1">
              {[
                ["Tomorrow", 1],
                ["3 days", 3],
                ["A week", 7],
              ].map(([text, days]) => (
                <Button
                  key={text}
                  look="quiet"
                  className="px-2 text-xs"
                  onClick={() =>
                    patch({ next_action_at: dayToTimestamp(daysFromToday(Number(days))) })
                  }
                >
                  {text}
                </Button>
              ))}
            </div>
          </div>
          <Field label="Possible value (₹)">
            {(id) => (
              <AutoSaveInput
                id={id}
                inputMode="decimal"
                value={moneyInput(lead.estimated_value_paise)}
                onSave={(text) => {
                  const value = text ? parseMoney(text) : 0;
                  if (value === null) toast.error("Enter the value as an amount, like 45000.");
                  else patch({ estimated_value_paise: value });
                }}
              />
            )}
          </Field>
          {lead.status === "lost" && (
            <Field label="Why was it lost?" className="sm:col-span-2">
              {(id) => (
                <AutoSaveInput
                  id={id}
                  value={lead.lost_reason}
                  onSave={(lost_reason) => patch({ lost_reason })}
                />
              )}
            </Field>
          )}
        </div>
      </Section>

      {(lead.goal || lead.budget || lead.message) && (
        <Section title="What they asked for">
          <dl className="space-y-2 text-sm">
            {[
              ["Goal", lead.goal],
              ["Budget", lead.budget],
              ["Message", lead.message],
            ].map(
              ([name, text]) =>
                text && (
                  <div key={name} className="grid grid-cols-[5rem_1fr] gap-2">
                    <dt className="text-neutral-600">{name}</dt>
                    <dd className="whitespace-pre-wrap break-words">{text}</dd>
                  </div>
                ),
            )}
          </dl>
        </Section>
      )}

      <Section title="Contact">
        <div className="grid gap-4 sm:grid-cols-2">
          {(["name", "company", "email", "phone"] as const).map((key) => (
            <Field key={key} label={key[0].toUpperCase() + key.slice(1)}>
              {(id) => (
                <AutoSaveInput
                  id={id}
                  value={lead[key] ?? ""}
                  onSave={(text) => {
                    if (text || key !== "name") patch({ [key]: text || null });
                  }}
                />
              )}
            </Field>
          ))}
          <Field label="Website" className="sm:col-span-2">
            {(id) => (
              <div className="flex gap-2">
                <AutoSaveInput
                  id={id}
                  value={lead.website ?? ""}
                  onSave={(text) => patch({ website: text || null })}
                />
                {lead.website && (
                  <a
                    className={buttonClass()}
                    href={websiteLink(lead.website)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Visit
                  </a>
                )}
              </div>
            )}
          </Field>
        </div>
      </Section>

      <Section title="Notes">
        <Field label="For the team only">
          {(id) => (
            <AutoSaveInput
              id={id}
              multiline
              value={lead.notes}
              onSave={(notes) => patch({ notes })}
            />
          )}
        </Field>
      </Section>

      <Section
        title="Their tracking page"
        action={
          <Button
            onClick={async () => {
              const link = `${window.location.origin}/portal/${lead.portal_token}/`;
              try {
                await navigator.clipboard.writeText(link);
                toast.success("Link copied");
              } catch {
                window.prompt("Copy this link", link);
              }
            }}
          >
            Copy link
          </Button>
        }
      >
        <Field label="Next steps" hint="They see this, with their enquiry and its stage.">
          {(id) => (
            <AutoSaveInput
              id={id}
              multiline
              value={lead.next_steps}
              onSave={(next_steps) => patch({ next_steps })}
            />
          )}
        </Field>
      </Section>

      <Checklist leadId={lead.id} />

      <Section title="History">
        <LogForm
          channels={CONTACT_CHANNELS}
          onLog={async (kind, text) => {
            await log(kind, text);
            if (kind !== "note") await markContacted();
          }}
        />
        <Timeline leadId={lead.id} />
      </Section>

      <Section title="Delete">
        <ConfirmButton
          question="Delete this lead and its history for good?"
          onConfirm={() =>
            save.mutate({
              run: async () => {
                await remove("leads", lead.id);
                open();
              },
              done: "Lead deleted",
            })
          }
        >
          <Trash2 className="h-4 w-4" aria-hidden /> Delete lead
        </ConfirmButton>
      </Section>

      {emailing && lead.email && (
        <EmailDialog
          to={lead.email}
          greeting={lead.name.split(" ")[0]}
          onClose={() => setEmailing(false)}
          onSent={async (subject, body) => {
            await log("email", `${subject}\n${body}`);
            await markContacted();
          }}
        />
      )}
    </Panel>
  );
}

function Checklist({ leadId }: { leadId: string }) {
  const tasks = useLeadTasks(leadId);
  const save = useSave();
  const [text, setText] = useState("");

  return (
    <Section title="To do for this lead">
      <ul className="mb-3 space-y-1 text-sm">
        {tasks.data?.map((t) => (
          <li key={t.id} className="flex items-center gap-2">
            <label className="flex min-h-9 flex-1 cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                className="h-4 w-4 accent-[#c8370f]"
                checked={t.done}
                onChange={() =>
                  save.mutate({ run: () => update("lead_tasks", t.id, { done: !t.done }) })
                }
              />
              <span className={t.done ? "text-neutral-500 line-through" : ""}>{t.label}</span>
            </label>
            <Button
              look="quiet"
              aria-label={`Remove ${t.label}`}
              onClick={() => save.mutate({ run: () => remove("lead_tasks", t.id) })}
            >
              <Trash2 className="h-4 w-4" aria-hidden />
            </Button>
          </li>
        ))}
      </ul>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          save.mutate({
            run: async () => {
              await insert("lead_tasks", { lead_id: leadId, label: text.trim() });
              setText("");
            },
          });
        }}
      >
        <input
          aria-label="New to-do"
          placeholder="Add a to-do"
          className={inputClass}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <Button type="submit" disabled={save.isPending}>
          Add
        </Button>
      </form>
    </Section>
  );
}

function Timeline({ leadId }: { leadId: string }) {
  const events = useLeadEvents(leadId);
  return (
    <ol className="mt-4 space-y-3 text-sm">
      {events.data?.map((e) => (
        <li key={e.id} className="border-l-2 border-neutral-200 pl-3">
          <p className="text-neutral-600">
            {eventTitle(e.kind, e.detail)} · {formatDateTime(e.created_at)}
          </p>
          {e.kind !== "stage" && e.kind !== "created" && (
            <p className="whitespace-pre-wrap break-words">{e.detail}</p>
          )}
        </li>
      ))}
    </ol>
  );
}

function eventTitle(kind: string, detail: string) {
  if (kind === "created") return `Came in: ${label(LEAD_SOURCES, detail)}`;
  if (kind === "stage") return `Moved to ${label(LEAD_STAGES, detail)}`;
  return label(CONTACT_CHANNELS, kind);
}
