import { useState } from "react";
import { Plus } from "lucide-react";
import {
  insert,
  remove,
  teamNames,
  update,
  useClients,
  useSave,
  useTasks,
  useTeam,
  type Task,
} from "../data";
import { formatDay, today, websiteLink } from "../format";
import { FINISHED_TASKS, label, PRIORITIES, TASK_STATUSES, TASK_TYPES } from "../labels";
import type { Open } from "../search";
import {
  Button,
  Card,
  ConfirmButton,
  Empty,
  Field,
  FormDialog,
  inputClass,
  Loaded,
  PageHeader,
  Pill,
  Select,
} from "../ui";

export default function WorkView({ id, open }: { id?: string; open: Open }) {
  const tasks = useTasks();
  const clients = useClients();
  const clientNames = Object.fromEntries(clients.data?.map((c) => [c.id, c.company_name]) ?? []);
  const people = teamNames(useTeam().data);
  const save = useSave();
  const [clientId, setClientId] = useState("");
  const [status, setStatus] = useState("open");
  const [adding, setAdding] = useState(false);

  const matches = (t: Task) =>
    (!clientId || t.client_id === clientId) &&
    (status === "open"
      ? !FINISHED_TASKS.includes(t.status)
      : status === "all" || t.status === status);

  return (
    <>
      <PageHeader title="Work">
        <Select
          aria-label="Client"
          className="w-44"
          placeholder="Every client"
          options={clientNames}
          value={clientId}
          onChange={(e) => setClientId(e.target.value)}
        />
        <Select
          aria-label="Status"
          className="w-40"
          options={{ open: "Not finished", all: "Everything", ...TASK_STATUSES }}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        />
        <Button look="primary" disabled={!clients.data?.length} onClick={() => setAdding(true)}>
          <Plus className="h-4 w-4" aria-hidden /> Add work
        </Button>
      </PageHeader>

      <Loaded query={tasks}>
        {(all) => {
          const shown = all.filter(matches);
          const selected = all.find((t) => t.id === id);
          return (
            <>
              <Card className="overflow-x-auto">
                {shown.length === 0 ? (
                  <Empty>
                    {clients.data?.length === 0
                      ? "Work belongs to a client, so add a client first."
                      : all.length === 0
                        ? "No work yet. Add the posts, reels, ads and reports you owe each client."
                        : "No work matches."}
                  </Empty>
                ) : (
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-neutral-200 text-neutral-600">
                      <tr>
                        <th className="px-4 py-3 font-medium">Work</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 font-medium">Due</th>
                        <th className="hidden px-4 py-3 font-medium md:table-cell">Who</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {shown.map((t) => (
                        <tr key={t.id}>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => open(t.id)}
                              className="cursor-pointer text-left font-medium hover:underline"
                            >
                              {t.title}
                            </button>{" "}
                            {t.priority === 1 && <Pill tone="red">Urgent</Pill>}
                            <div className="text-neutral-600">
                              {clientNames[t.client_id]} · {label(TASK_TYPES, t.deliverable_type)}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <Select
                              aria-label={`Status of ${t.title}`}
                              className="w-40"
                              options={TASK_STATUSES}
                              value={t.status}
                              onChange={(e) => {
                                const changes = statusChange(t, e.target.value);
                                save.mutate({ run: () => update("tasks", t.id, changes) });
                              }}
                            />
                          </td>
                          <td
                            className={`whitespace-nowrap px-4 py-3 ${t.due_date && t.due_date < today() && !FINISHED_TASKS.includes(t.status) ? "font-medium text-red-700" : ""}`}
                          >
                            {t.due_date ? formatDay(t.due_date) : "–"}
                          </td>
                          <td className="hidden px-4 py-3 md:table-cell">
                            {t.assignee_id ? (people[t.assignee_id] ?? "–") : "–"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </Card>
              {(adding || selected) && (
                <TaskForm
                  key={selected?.id ?? "new"}
                  task={selected ?? null}
                  clientId={clientId}
                  clientNames={clientNames}
                  people={people}
                  onClose={() => {
                    setAdding(false);
                    open();
                  }}
                />
              )}
            </>
          );
        }}
      </Loaded>
    </>
  );
}

const statusChange = (task: Task | null, status: string) => ({
  status,
  published_at: status === "published" ? (task?.published_at ?? new Date().toISOString()) : null,
});

function TaskForm({
  task,
  clientId,
  clientNames,
  people,
  onClose,
}: {
  task: Task | null;
  clientId: string;
  clientNames: Record<string, string>;
  people: Record<string, string>;
  onClose: () => void;
}) {
  const save = useSave();
  const [form, setForm] = useState({
    title: task?.title ?? "",
    client_id: task?.client_id ?? clientId,
    deliverable_type: task?.deliverable_type ?? "post",
    status: task?.status ?? "todo",
    priority: String(task?.priority ?? 2),
    due_date: task?.due_date ?? "",
    assignee_id: task?.assignee_id ?? "",
    description: task?.description ?? "",
    preview_url: task?.preview_url ?? "",
  });
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm({ ...form, [key]: e.target.value });

  return (
    <FormDialog
      title={task ? "Edit work" : "Add work"}
      submit="Save"
      busy={save.isPending}
      onClose={onClose}
      onSubmit={() =>
        save.mutate({
          run: async () => {
            const row = {
              ...form,
              ...statusChange(task, form.status),
              title: form.title.trim(),
              priority: Number(form.priority),
              due_date: form.due_date || null,
              assignee_id: form.assignee_id || null,
              preview_url: form.preview_url.trim() && websiteLink(form.preview_url.trim()),
            };
            if (task) await update("tasks", task.id, row);
            else await insert("tasks", row);
            onClose();
          },
        })
      }
    >
      <Field label="What needs doing">
        {(id) => (
          <input
            id={id}
            className={inputClass}
            required
            value={form.title}
            onChange={set("title")}
          />
        )}
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Client">
          {(id) => (
            <Select
              id={id}
              required
              placeholder="Choose a client"
              options={clientNames}
              value={form.client_id}
              onChange={set("client_id")}
            />
          )}
        </Field>
        <Field label="Type">
          {(id) => (
            <Select
              id={id}
              options={TASK_TYPES}
              value={form.deliverable_type}
              onChange={set("deliverable_type")}
            />
          )}
        </Field>
        <Field label="Due">
          {(id) => (
            <input
              id={id}
              type="date"
              className={inputClass}
              value={form.due_date}
              onChange={set("due_date")}
            />
          )}
        </Field>
        <Field label="Who">
          {(id) => (
            <Select
              id={id}
              placeholder="Nobody yet"
              options={people}
              value={form.assignee_id}
              onChange={set("assignee_id")}
            />
          )}
        </Field>
        <Field label="Status">
          {(id) => (
            <Select id={id} options={TASK_STATUSES} value={form.status} onChange={set("status")} />
          )}
        </Field>
        <Field label="Priority">
          {(id) => (
            <Select id={id} options={PRIORITIES} value={form.priority} onChange={set("priority")} />
          )}
        </Field>
      </div>
      <Field label="Brief">
        {(id) => (
          <textarea
            id={id}
            rows={3}
            className={inputClass}
            value={form.description}
            onChange={set("description")}
          />
        )}
      </Field>
      <Field label="Link to the file or preview">
        {(id) => (
          <input
            id={id}
            className={inputClass}
            value={form.preview_url}
            onChange={set("preview_url")}
          />
        )}
      </Field>
      {task?.client_feedback && (
        <p className="rounded-lg bg-neutral-100 p-3 text-sm">
          <span className="font-medium">Client said:</span> {task.client_feedback}
        </p>
      )}
      {task && (
        <ConfirmButton
          question="Delete this for good?"
          onConfirm={() =>
            save.mutate({
              run: async () => {
                await remove("tasks", task.id);
                onClose();
              },
            })
          }
        >
          Delete
        </ConfirmButton>
      )}
    </FormDialog>
  );
}
