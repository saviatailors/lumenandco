import { useState } from "react";
import { useToast } from "@/app/components/ui/Toast";
import {
  insert,
  removeTeamAccess,
  setTeamAccess,
  update,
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

function TeamAccess({ member }: { member: Member }) {
  const access = useTeamAccess();
  const team = useTeam();
  const save = useSave();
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
            },
            done: "They can now sign in with their email",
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
                <span className={`min-w-52 flex-1 ${s.is_active ? "" : "text-neutral-500"}`}>
                  {s.name}
                </span>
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
