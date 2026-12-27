import type { ReactNode } from "react";
import { update, useClients, useSave, useTasks, type Task } from "../data";
import { daysFromToday, formatDay, today } from "../format";
import { FINISHED_TASKS, label, TASK_STATUSES, TASK_TYPES } from "../labels";
import type { Open } from "../search";
import { Button, Card, Empty, Loaded, PageHeader, Pill } from "../ui";
import type { Member } from "../useTeamSession";

const WAITING = ["internal_review", "client_approval"];

/** One person's own list, most pressing first. */
export default function MyWorkView({ open, member }: { open: Open; member: Member }) {
  const tasks = useTasks();
  const clients = useClients();
  const save = useSave();
  const clientName = (t: Task) =>
    clients.data?.find((c) => c.id === t.client_id)?.company_name ?? "";

  const row = (t: Task, action?: ReactNode) => (
    <li key={t.id} className="flex items-center gap-3 px-4 py-3 text-sm">
      <button
        type="button"
        onClick={() => open(t.id, "work")}
        className="min-w-0 flex-1 cursor-pointer text-left hover:underline"
      >
        <span className="block font-medium">
          {t.title} {t.priority === 1 && <Pill tone="red">Urgent</Pill>}
        </span>
        <span className="block text-neutral-600">
          {clientName(t)} · {label(TASK_TYPES, t.deliverable_type)} ·{" "}
          {label(TASK_STATUSES, t.status)}
        </span>
      </button>
      {t.due_date && (
        <span
          className={`shrink-0 tabular-nums ${t.due_date < today() ? "font-medium text-red-700" : "text-neutral-600"}`}
        >
          {t.due_date === today() ? "Today" : formatDay(t.due_date)}
        </span>
      )}
      {action}
    </li>
  );

  return (
    <>
      <PageHeader title="My work" />
      <Loaded query={tasks}>
        {(all) => {
          const unfinished = all.filter((t) => !FINISHED_TASKS.includes(t.status));
          const mine = unfinished.filter((t) => t.assignee_id === member.id);
          const active = mine.filter((t) => !WAITING.includes(t.status));
          const changes = active.filter((t) => t.status === "changes_requested");
          const rest = active.filter((t) => t.status !== "changes_requested");
          const soon = (t: Task) => t.due_date !== null && t.due_date <= daysFromToday(7);
          const groups = [
            { title: "Changes asked", items: changes },
            { title: "Due this week", items: rest.filter(soon) },
            { title: "Later", items: rest.filter((t) => !soon(t)) },
            {
              title: "Waiting for approval",
              items: mine.filter((t) => WAITING.includes(t.status)),
            },
          ].filter((g) => g.items.length > 0);
          const free = unfinished.filter((t) => !t.assignee_id);

          return (
            <div className="space-y-6">
              {groups.length === 0 && (
                <Card>
                  <Empty>Nothing is assigned to you right now.</Empty>
                </Card>
              )}
              {groups.map((g) => (
                <Group key={g.title} title={g.title}>
                  {g.items.map((t) => row(t))}
                </Group>
              ))}
              {free.length > 0 && (
                <Group title="Nobody has this yet">
                  {free.map((t) =>
                    row(
                      t,
                      <Button
                        disabled={save.isPending}
                        onClick={() =>
                          save.mutate({
                            run: () => update("tasks", t.id, { assignee_id: member.id }),
                          })
                        }
                      >
                        Take it
                      </Button>,
                    ),
                  )}
                </Group>
              )}
            </div>
          );
        }}
      </Loaded>
    </>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 text-base font-semibold">{title}</h2>
      <Card>
        <ul className="divide-y divide-neutral-200">{children}</ul>
      </Card>
    </section>
  );
}
