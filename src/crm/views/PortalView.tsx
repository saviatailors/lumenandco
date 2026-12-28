import { ExternalLink } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { sendPortalInvite } from "@/lib/email.functions";
import { update, useClients, useSave } from "../data";
import type { Open } from "../search";
import { Button, buttonClass, Card, Empty, Loaded, PageHeader } from "../ui";

/** Who at each client can sign in to the portal, and what it looks like to them. */
export default function PortalView({ open }: { open: Open }) {
  const clients = useClients();
  const save = useSave();
  const invite = useServerFn(sendPortalInvite);

  return (
    <>
      <PageHeader title="Client portal" />
      <p className="mb-4 max-w-2xl text-sm text-neutral-600">
        Clients sign in at www.lumenandco.in/client to approve work, see their invoices and message
        you. They only ever see their own company.
      </p>
      <Loaded query={clients}>
        {(all) => {
          const current = all.filter((c) => c.status !== "churned");
          if (!current.length) {
            return (
              <Card>
                <Empty>No clients yet. Add one under Clients first.</Empty>
              </Card>
            );
          }
          return (
            <div className="space-y-4">
              {current.map((client) => (
                <Card key={client.id} className="p-4">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-semibold">{client.company_name}</h2>
                    <a
                      className={buttonClass()}
                      href={`/client/?as=${client.id}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <ExternalLink className="h-4 w-4" aria-hidden /> See what they see
                    </a>
                  </div>
                  <ul className="divide-y divide-neutral-200 text-sm">
                    {client.client_contacts.map((p) => (
                      <li
                        key={p.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-2"
                      >
                        <span>
                          <span className="font-medium">{p.full_name}</span>
                          <span className="block text-neutral-600">
                            {p.email ?? "No email, so they can't sign in"}
                            {p.portal_access && !p.profile_id && " · hasn't signed in yet"}
                          </span>
                        </span>
                        <span className="flex flex-wrap items-center gap-4">
                          <label className="flex cursor-pointer items-center gap-2">
                            <input
                              type="checkbox"
                              className="h-4 w-4 accent-[#c8370f]"
                              disabled={!p.email || save.isPending}
                              checked={p.portal_access}
                              onChange={(e) => {
                                const portal_access = e.target.checked;
                                save.mutate({
                                  run: () => update("client_contacts", p.id, { portal_access }),
                                });
                              }}
                            />
                            Can sign in
                          </label>
                          <label className="flex cursor-pointer items-center gap-2">
                            <input
                              type="checkbox"
                              className="h-4 w-4 accent-[#c8370f]"
                              disabled={!p.portal_access || save.isPending}
                              checked={p.can_approve}
                              onChange={(e) => {
                                const can_approve = e.target.checked;
                                save.mutate({
                                  run: () => update("client_contacts", p.id, { can_approve }),
                                });
                              }}
                            />
                            Can approve work
                          </label>
                          <Button
                            disabled={!p.portal_access || save.isPending}
                            onClick={() =>
                              save.mutate({
                                run: () => invite({ data: { contactId: p.id } }),
                                done: `Invite sent to ${p.email}`,
                              })
                            }
                          >
                            Email an invite
                          </Button>
                        </span>
                      </li>
                    ))}
                  </ul>
                  <Button look="quiet" className="mt-1" onClick={() => open(client.id, "clients")}>
                    Add or edit contacts
                  </Button>
                </Card>
              ))}
            </div>
          );
        }}
      </Loaded>
    </>
  );
}
