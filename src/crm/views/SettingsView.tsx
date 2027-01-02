import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { sendTeamInvite } from "@/lib/email.functions";
import { useToast } from "@/app/components/ui/Toast";
import {
  insert,
  removeTeamAccess,
  setTeamAccess,
  update,
  updateBusiness,
  useBusiness,
  useSave,
  useServices,
  useTeam,
  useTeamAccess,
} from "../data";
import { moneyInput, parseMoney } from "../format";
import { TEAM_ROLES } from "../labels";
import {
  AutoSaveInput,
  Button,
  buttonClass,
  Card,
  ConfirmButton,
  Field,
  inputClass,
  Loaded,
  PageHeader,
  Section,
  Select,
} from "../ui";
import { isAdmin, type Member } from "../useTeamSession";

const TEMPLATES = [
  ["Proposal", "Lumen & Co — Proposal Template.html"],
  ["Client onboarding form", "Lumen & Co — Client Onboarding Form.html"],
  ["Monthly report", "Lumen & Co — Monthly Report.html"],
];

export default function SettingsView({ member }: { member: Member }) {
  return (
    <>
      <PageHeader title="Settings" />
      <Card className="px-5">
        <MyName member={member} />
        {isAdmin(member) && (
          <>
            <BusinessDetails />
            <TeamAccess member={member} />
            <Services />
          </>
        )}
        <Section title="Document templates">
          <ul className="flex flex-wrap gap-2">
            {TEMPLATES.map(([name, file]) => (
              <li key={file}>
                <a
                  className={buttonClass()}
                  href={`/html-templates/${encodeURIComponent(file)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </Section>
      </Card>
    </>
  );
}

function MyName({ member }: { member: Member }) {
  const save = useSave();
  const team = useTeam();
  const saved = team.data?.find((m) => m.id === member.id)?.full_name ?? "";
  return (
    <Section title="You">
      <Field label="Your name" hint={`Signed in as ${member.email}`} className="max-w-sm">
        {(id) => (
          <AutoSaveInput
            id={id}
            value={saved}
            onSave={(full_name) =>
              save.mutate({
                run: () => update("profiles", member.id, { full_name }),
                done: "Name saved",
              })
            }
          />
        )}
      </Field>
    </Section>
  );
}

function BusinessDetails() {
  const business = useBusiness();
  const save = useSave();
  const toast = useToast();
  return (
    <Section title="Your business">
      <p className="mb-3 text-sm text-neutral-600">Printed on every invoice.</p>
      <Loaded query={business}>
        {(b) => (
          <div className="grid gap-4 sm:grid-cols-2">
            {(
              [
                ["name", "Business name"],
                ["gstin", "GSTIN"],
                ["email", "Billing email"],
                ["phone", "Phone"],
              ] as const
            ).map(([key, text]) => (
              <Field key={key} label={text}>
                {(id) => (
                  <AutoSaveInput
                    id={id}
                    value={b[key]}
                    onSave={(value) => save.mutate({ run: () => updateBusiness({ [key]: value }) })}
                  />
                )}
              </Field>
            ))}
            <Field label="Address">
              {(id) => (
                <AutoSaveInput
                  id={id}
                  multiline
                  value={b.address}
                  onSave={(address) => save.mutate({ run: () => updateBusiness({ address }) })}
                />
              )}
            </Field>
            <Field label="How clients pay you" hint="Bank account or UPI. Clients see this.">
              {(id) => (
                <AutoSaveInput
                  id={id}
                  multiline
                  value={b.payment_details}
                  onSave={(payment_details) =>
                    save.mutate({ run: () => updateBusiness({ payment_details }) })
                  }
                />
              )}
            </Field>
            <Field label="Usual GST (%)" hint="New invoices start with this.">
              {(id) => (
                <AutoSaveInput
                  id={id}
                  inputMode="decimal"
                  value={String(b.gst_percent)}
                  onSave={(text) => {
                    const gst_percent = Number(text);
                    if (!(gst_percent >= 0 && gst_percent <= 100)) {
                      toast.error("Enter a percentage from 0 to 100.");
                    } else save.mutate({ run: () => updateBusiness({ gst_percent }) });
                  }}
                />
              )}
            </Field>
          </div>
        )}
      </Loaded>
    </Section>
  );
}

function TeamAccess({ member }: { member: Member }) {
  const access = useTeamAccess();
  const team = useTeam();
  const save = useSave();
  const invite = useServerFn(sendTeamInvite);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("staff");

  return (
    <Section title="Who can sign in">
      <Loaded query={access}>
        {(people) => (
          <ul className="mb-4 divide-y divide-neutral-200 text-sm">
            {people.map((p) => {
              const person = team.data?.find((m) => m.email === p.email);
              const isMe = p.email === member.email;
              return (
                <li
                  key={p.email}
                  className="flex flex-wrap items-center justify-between gap-2 py-2"
                >
                  <span>
                    <span className="font-medium">{person?.full_name || p.email}</span>
                    <span className="block text-neutral-600">
                      {isMe ? "You" : person ? p.email : "Hasn't signed in yet"}
                    </span>
                  </span>
                  <span className="flex flex-wrap items-center gap-2">
                    <Select
                      aria-label={`Role of ${p.email}`}
                      className="w-28"
                      options={TEAM_ROLES}
                      value={p.role}
                      disabled={isMe}
                      onChange={(e) => {
                        const newRole = e.target.value;
                        save.mutate({ run: () => setTeamAccess(p.email, newRole) });
                      }}
                    />
                    {!isMe && (
                      <ConfirmButton
                        question="Take away access?"
                        onConfirm={() => save.mutate({ run: () => removeTeamAccess(p.email) })}
                      >
                        Remove
                      </ConfirmButton>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </Loaded>
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate({
            run: async () => {
              await setTeamAccess(email, role);
              setEmail("");
              await invite({ data: { email } }).catch((err: Error) => {
                throw new Error(`They can sign in, but the email failed: ${err.message}`);
              });
            },
            done: `${email} can now sign in, and we emailed them how`,
          });
        }}
      >
        <Field label="Add someone by email" className="w-64">
          {(id) => (
            <input
              id={id}
              type="email"
              required
              className={inputClass}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          )}
        </Field>
        <Select
          aria-label="Role"
          className="w-28"
          options={TEAM_ROLES}
          value={role}
          onChange={(e) => setRole(e.target.value)}
        />
        <Button type="submit" disabled={save.isPending}>
          Add
        </Button>
      </form>
      <p className="mt-2 text-xs text-neutral-500">
        Staff see their work, deliverables, chat, leads and clients. Owners and admins also see
        money and the client portal, and approve work before a client sees it.
      </p>
    </Section>
  );
}

function Services() {
  const services = useServices();
  const save = useSave();
  const toast = useToast();
  const [name, setName] = useState("");

  return (
    <Section title="Services and prices">
      <p className="mb-3 text-sm text-neutral-600">
        These are suggested when you write a contract or an invoice.
      </p>
      <Loaded query={services}>
        {(all) => (
          <ul className="mb-4 space-y-2 text-sm">
            {all.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center gap-3">
                <AutoSaveInput
                  aria-label={`Name of ${s.name}`}
                  className={`min-w-52 flex-1 ${s.is_active ? "" : "text-neutral-500"}`}
                  value={s.name}
                  onSave={(name) => {
                    if (name) save.mutate({ run: () => update("services", s.id, { name }) });
                  }}
                />
                <AutoSaveInput
                  aria-label={`Price of ${s.name} in rupees`}
                  placeholder="₹ price"
                  inputMode="decimal"
                  className="w-32"
                  value={moneyInput(s.default_price_paise)}
                  onSave={(text) => {
                    const price = text ? parseMoney(text) : 0;
                    if (price === null) toast.error("Enter the price as an amount, like 45000.");
                    else
                      save.mutate({
                        run: () => update("services", s.id, { default_price_paise: price }),
                      });
                  }}
                />
                <Button
                  className="w-20"
                  onClick={() =>
                    save.mutate({
                      run: () => update("services", s.id, { is_active: !s.is_active }),
                    })
                  }
                >
                  {s.is_active ? "Hide" : "Show"}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Loaded>
      <form
        className="flex max-w-md gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          save.mutate({
            run: async () => {
              await insert("services", { name: name.trim() });
              setName("");
            },
          });
        }}
      >
        <input
          aria-label="New service"
          placeholder="Add a service"
          className={inputClass}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Button type="submit">Add</Button>
      </form>
    </Section>
  );
}
