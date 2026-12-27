import { useState } from "react";
import { insert, update, useSave, type Task } from "../data";
import { PRIORITIES, TASK_TYPES } from "../labels";
import { Field, FormDialog, inputClass, Select } from "../ui";

export default function TaskForm({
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
    priority: String(task?.priority ?? 2),
    due_date: task?.due_date ?? "",
    assignee_id: task?.assignee_id ?? "",
    description: task?.description ?? "",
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
              title: form.title.trim(),
              priority: Number(form.priority),
              due_date: form.due_date || null,
              assignee_id: form.assignee_id || null,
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
        <Field
          label="Client"
          hint={task ? "Work stays with the client it was made for." : undefined}
        >
          {(id) => (
            <Select
              id={id}
              required
              disabled={!!task}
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
        <Field label="Priority">
          {(id) => (
            <Select id={id} options={PRIORITIES} value={form.priority} onChange={set("priority")} />
          )}
        </Field>
      </div>
      <Field label="Brief" hint="The client can read this once the work is sent to them.">
        {(id) => (
          <textarea
            id={id}
            rows={4}
            className={inputClass}
            value={form.description}
            onChange={set("description")}
          />
        )}
      </Field>
    </FormDialog>
  );
}
