import { useState } from "react";
import { Plus } from "lucide-react";
import { teamNames, useClients, useTasks, useTeam, type Task } from "../data";
import { formatDay, today } from "../format";
import { FINISHED_TASKS, label, TASK_STATUSES, TASK_TYPES } from "../labels";
import type { Open } from "../search";
import { Button, Loaded, PageHeader, Pill, Select } from "../ui";
import type { Member } from "../useTeamSession";
import TaskForm from "./TaskForm";
import TaskPanel from "./TaskPanel";

const BOARD = [
  "todo",
  "in_progress",
  "changes_requested",
  "internal_review",
  "client_approval",
  "approved",
] as const;

export default function WorkView({
  id,
  open,
  member,
}: {
  id?: string;
  open: Open;
  member: Member;
}) {
  const tasks = useTasks();
  const clients = useClients();
  const clientNames = Object.fromEntries(clients.data?.map((c) => [c.id, c.company_name]) ?? []);
  const people = teamNames(useTeam().data);
  const [clientId, setClientId] = useState("");
  const [person, setPerson] = useState("");
  const [show, setShow] = useState("board");
  const [adding, setAdding] = useState(false);

  const matches = (t: Task) =>
    (!clientId || t.client_id === clientId) && (!person || t.assignee_id === person);

  return (
    <>
      <PageHeader title="Deliverables">
        <Select
          aria-label="Show"
          className="w-36"
          options={{ board: "In progress", finished: "Finished" }}
          value={show}
          onChange={(e) => setShow(e.target.value)}
        />
        <Select
          aria-label="Client"
          className="w-40"
          placeholder="Every client"
          options={clientNames}
          value={clientId}
          onChange={(e) => setClientId(e.target.value)}
        />
        <Select
          aria-label="Person"
          className="w-40"
          placeholder="Everyone"
          options={people}
          value={person}
          onChange={(e) => setPerson(e.target.value)}
        />
        <Button look="primary" disabled={!clients.data?.length} onClick={() => setAdding(true)}>
          <Plus className="h-4 w-4" aria-hidden /> Add work
        </Button>
      </PageHeader>
      <p className="mb-4 text-sm text-neutral-600">
        {clients.data?.length === 0
          ? "Work belongs to a client, so add a client first."
          : "Each piece moves left to right. A client sees it only after an owner or admin approves it."}
      </p>

      <Loaded query={tasks}>
        {(all) => {
          const shown = all.filter(matches);
          const selected = all.find((t) => t.id === id);
          const columns: { status: string; items: Task[] }[] =
            show === "board"
              ? BOARD.map((status) => ({ status, items: shown.filter((t) => t.status === status) }))
              : ["published", "done"].map((status) => ({
                  status,
                  items: shown.filter((t) => t.status === status).reverse(),
                }));
          return (
            <>
              <div className="flex gap-3 overflow-x-auto pb-3">
                {columns.map(({ status, items }) => (
                  <section
                    key={status}
                    aria-label={label(TASK_STATUSES, status)}
                    className="w-60 shrink-0 rounded-xl bg-neutral-100 p-2"
                  >
                    <h2 className="flex justify-between px-2 py-1.5 text-sm font-semibold">
                      {label(TASK_STATUSES, status)}
                      <span className="font-normal text-neutral-600">{items.length}</span>
                    </h2>
                    <ul className="space-y-2">
                      {items.map((t) => (
                        <li key={t.id}>
                          <button
                            type="button"
                            onClick={() => open(t.id)}
                            className="w-full cursor-pointer rounded-lg border border-neutral-200 bg-white p-3 text-left text-sm hover:border-neutral-400"
                          >
                            <span className="block break-words font-medium">{t.title}</span>
                            <span className="block text-neutral-600">
                              {clientNames[t.client_id]} · {label(TASK_TYPES, t.deliverable_type)}
                            </span>
                            <span className="mt-2 flex flex-wrap items-center justify-between gap-1 text-xs text-neutral-600">
                              {t.assignee_id ? (people[t.assignee_id] ?? "") : "Nobody yet"}
                              {t.due_date && (
                                <span
                                  className={
                                    t.due_date < today() && !FINISHED_TASKS.includes(t.status)
                                      ? "font-medium text-red-700"
                                      : ""
                                  }
                                >
                                  Due {formatDay(t.due_date)}
                                </span>
                              )}
                              {t.priority === 1 && <Pill tone="red">Urgent</Pill>}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
              {selected && (
                <TaskPanel
                  key={selected.id}
                  task={selected}
                  client={clients.data?.find((c) => c.id === selected.client_id)}
                  clientNames={clientNames}
                  people={people}
                  open={open}
                  member={member}
                />
              )}
            </>
          );
        }}
      </Loaded>
      {adding && (
        <TaskForm
          task={null}
          clientId={clientId}
          clientNames={clientNames}
          people={people}
          onClose={() => setAdding(false)}
        />
      )}
    </>
  );
}
