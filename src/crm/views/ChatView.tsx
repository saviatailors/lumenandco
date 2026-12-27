import { cn } from "@/lib/utils";
import ChatThread from "../ChatThread";
import { useChatChannels, useClients } from "../data";
import type { Open } from "../search";
import { Card, PageHeader } from "../ui";
import type { Member } from "../useTeamSession";

/** The open channel is the "id" in the address: "team" or a client's id. */
export default function ChatView({
  id = "team",
  open,
  member,
}: {
  id?: string;
  open: Open;
  member: Member;
}) {
  const clients = useClients().data ?? [];
  const activity = Object.fromEntries(
    useChatChannels().data?.map((c) => [c.channel, c] as const) ?? [],
  );
  const lastAt = (channel: string) => activity[channel]?.last_at ?? "";
  const channels = [
    { id: "team", name: "Team", about: "Only the team sees this." },
    ...clients
      .filter((c) => c.status !== "churned" || activity[c.id])
      .sort((a, b) => lastAt(b.id).localeCompare(lastAt(a.id)))
      .map((c) => ({
        id: c.id,
        name: c.company_name,
        about: c.client_contacts.some((p) => p.portal_access)
          ? "The client sees this in their portal."
          : "Nobody at this client has portal access yet, so they can't see this.",
      })),
  ];
  const current = channels.find((c) => c.id === id) ?? channels[0];

  return (
    <>
      <PageHeader title="Lumen chat" />
      <Card className="flex h-[calc(100dvh-11rem)] min-h-96 flex-col overflow-hidden md:flex-row">
        <ul className="flex shrink-0 gap-1 overflow-x-auto border-b border-neutral-200 p-2 md:w-56 md:flex-col md:overflow-y-auto md:border-b-0 md:border-r">
          {channels.map((c) => (
            <li key={c.id} className="shrink-0">
              <button
                type="button"
                aria-current={c.id === current.id}
                onClick={() => open(c.id)}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium",
                  c.id === current.id ? "bg-orange-50 text-[#a92e0c]" : "hover:bg-neutral-100",
                )}
              >
                <span className="max-w-40 truncate">{c.name}</span>
                {c.id !== current.id && activity[c.id]?.unread > 0 && (
                  <span className="rounded-full bg-[#c8370f] px-1.5 text-xs text-white">
                    {activity[c.id].unread}
                    <span className="sr-only"> unread</span>
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
        <section aria-label={current.name} className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="border-b border-neutral-200 px-4 py-3">
            <h2 className="font-semibold">{current.name}</h2>
            <p className="text-sm text-neutral-600">{current.about}</p>
          </div>
          <div className="min-h-0 flex-1">
            <ChatThread
              key={current.id}
              channel={current.id}
              myId={member.id}
              empty="No messages yet."
            />
          </div>
        </section>
      </Card>
    </>
  );
}
