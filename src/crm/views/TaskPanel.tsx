import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { sendReviewRequest } from "@/lib/email.functions";
import {
  addVersion,
  insert,
  removeWithFiles,
  update,
  useComments,
  useSave,
  useVersions,
  type Client,
  type Task,
} from "../data";
import { formatDateTime, formatDay, websiteLink } from "../format";
import { FINISHED_TASKS, label, TASK_STATUSES, TASK_TYPES } from "../labels";
import type { Open } from "../search";
import {
  Button,
  ConfirmButton,
  Empty,
  Field,
  inputClass,
  Loaded,
  Panel,
  Pill,
  Section,
  Select,
} from "../ui";
import { isAdmin, type Member } from "../useTeamSession";
import VersionPreview from "../VersionPreview";
import TaskForm from "./TaskForm";

export default function TaskPanel({
  task,
  client,
  clientNames,
  people,
  open,
  member,
}: {
  task: Task;
  client: Client | undefined;
  clientNames: Record<string, string>;
  people: Record<string, string>;
  open: Open;
  member: Member;
}) {
  const save = useSave();
  const versions = useVersions(task.id);
  const [editing, setEditing] = useState(false);

  return (
    <Panel
      title={task.title}
      subtitle={[
        client?.company_name,
        label(TASK_TYPES, task.deliverable_type),
        task.assignee_id && people[task.assignee_id],
        task.due_date && `due ${formatDay(task.due_date)}`,
      ]
        .filter(Boolean)
        .join(" · ")}
      onClose={() => open()}
    >
      <NextStep
        task={task}
        client={client}
        hasVersion={!!versions.data?.length}
        admin={isAdmin(member)}
      />

      <Section
        title="Versions"
        action={
          task.status === "internal_review" ? <Pill>Client can't see new ones yet</Pill> : null
        }
      >
        <Loaded query={versions}>
          {(all) => (
            <>
              {all.length > 0 && <VersionPreview version={all[0]} title={task.title} />}
              <ul className="mt-3 space-y-1 text-sm">
                {all.map((v) => (
                  <li key={v.id} className="flex justify-between gap-3">
                    <span>
                      Version {v.version}
                      {v.created_by && people[v.created_by] && ` by ${people[v.created_by]}`}
                    </span>
                    <span className="text-neutral-600">
                      {formatDateTime(v.created_at)}
                      {v.shared_at ? " · shared with client" : ""}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Loaded>
        {!["published", "done"].includes(task.status) && <AddVersion taskId={task.id} />}
      </Section>

      <Section title="Brief" action={<Button onClick={() => setEditing(true)}>Edit</Button>}>
        <p className="whitespace-pre-wrap break-words text-sm">
          {task.description || <span className="text-neutral-600">No brief yet.</span>}
        </p>
      </Section>

      <Comments task={task} />

      <Section title="Delete">
        <ConfirmButton
          question="Delete this, its versions and comments for good?"
          onConfirm={() =>
            save.mutate({
              run: async () => {
                await removeWithFiles("tasks", task.id);
                open();
              },
            })
          }
        >
          Delete work
        </ConfirmButton>
      </Section>

      {editing && (
        <TaskForm
          task={task}
          clientId=""
          clientNames={clientNames}
          people={people}
          onClose={() => setEditing(false)}
        />
      )}
    </Panel>
  );
}

/** Where the work is, and the one or two things that can happen next. */
function NextStep({
  task,
  client,
  hasVersion,
  admin,
}: {
  task: Task;
  client: Client | undefined;
  hasVersion: boolean;
  admin: boolean;
}) {
  const save = useSave();
  const emailClient = useServerFn(sendReviewRequest);
  const approvers =
    client?.client_contacts.filter((p) => p.portal_access && p.can_approve && p.email) ?? [];
  const [notify, setNotify] = useState(true);

  const move = (status: string) => update("tasks", task.id, { status });
  const step = (text: string, status: string, look: "primary" | "plain" = "primary") => (
    <Button
      look={look}
      disabled={save.isPending}
      onClick={() => save.mutate({ run: () => move(status) })}
    >
      {text}
    </Button>
  );
  const publish = (
    <Button
      look="primary"
      disabled={save.isPending}
      onClick={() =>
        save.mutate({
          run: () =>
            update("tasks", task.id, {
              status: "published",
              published_at: new Date().toISOString(),
            }),
        })
      }
    >
      Mark as published
    </Button>
  );

  // The team can't choose steps that need an approval; the database refuses too.
  const allowed = Object.fromEntries(
    Object.entries(TASK_STATUSES).filter(
      ([status]) =>
        admin ||
        status === task.status ||
        !(
          ["client_approval", "approved"].includes(status) ||
          (["published", "done"].includes(status) && !FINISHED_TASKS.includes(task.status))
        ),
    ),
  );

  return (
    <div className="my-4 space-y-3 rounded-xl bg-neutral-100 p-4 text-sm">
      <div className="flex items-center justify-between gap-3">
        <span className="font-semibold">{label(TASK_STATUSES, task.status)}</span>
        <Select
          aria-label="Move to"
          className="w-40"
          options={allowed}
          value={task.status}
          disabled={save.isPending}
          onChange={(e) => {
            const status = e.target.value;
            save.mutate({ run: () => move(status) });
          }}
        />
      </div>

      {task.status === "changes_requested" && task.client_feedback && (
        <p className="whitespace-pre-wrap break-words">
          <span className="font-medium">Client said:</span> {task.client_feedback}
        </p>
      )}

      {task.status === "todo" && step("Start", "in_progress")}
      {["in_progress", "changes_requested"].includes(task.status) && (
        <>
          {!hasVersion && <p className="text-neutral-600">Add a version below first.</p>}
          <Button
            look="primary"
            disabled={!hasVersion || save.isPending}
            onClick={() => save.mutate({ run: () => move("internal_review") })}
          >
            Send for approval
          </Button>
        </>
      )}
      {task.status === "internal_review" &&
        (admin ? (
          <>
            <p className="text-neutral-600">
              {approvers.length
                ? `${approvers.map((p) => p.full_name).join(" and ")} can approve it in the portal.`
                : "Nobody at this client can approve in the portal yet. Give someone access under Client portal, or record their answer here yourself."}
            </p>
            {approvers.length > 0 && (
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-[#c8370f]"
                  checked={notify}
                  onChange={(e) => setNotify(e.target.checked)}
                />
                Email them that it's ready
              </label>
            )}
            <div className="flex flex-wrap gap-2">
              <Button
                look="primary"
                disabled={save.isPending}
                onClick={() =>
                  save.mutate({
                    run: async () => {
                      await move("client_approval");
                      if (!notify || !approvers.length) return;
                      await emailClient({ data: { taskId: task.id } }).catch((err: Error) => {
                        throw new Error(
                          `It was sent to the portal, but the email failed: ${err.message}`,
                        );
                      });
                    },
                    done: "Sent to the client",
                  })
                }
              >
                Approve and send to client
              </Button>
              {step("Needs changes", "changes_requested", "plain")}
            </div>
          </>
        ) : (
          <p className="text-neutral-600">Waiting for an owner or admin to approve it.</p>
        ))}
      {task.status === "client_approval" && (
        <>
          <p className="text-neutral-600">Waiting for the client.</p>
          {admin && (
            <div className="flex flex-wrap gap-2">
              {step("They approved it", "approved", "plain")}
              {step("They want changes", "changes_requested", "plain")}
            </div>
          )}
        </>
      )}
      {task.status === "approved" && (
        <div className="flex flex-wrap gap-2">
          {publish}
          {step("Mark as done", "done", "plain")}
        </div>
      )}
    </div>
  );
}

function AddVersion({ taskId }: { taskId: string }) {
  const save = useSave();
  const [link, setLink] = useState("");
  return (
    <div className="mt-4 grid gap-3 sm:grid-cols-2">
      <Field label="Upload a new version">
        {(id) => (
          <input
            id={id}
            type="file"
            className={inputClass}
            disabled={save.isPending}
            onChange={(e) => {
              const input = e.target;
              const file = input.files?.[0];
              if (!file) return;
              save.mutate(
                { run: () => addVersion(taskId, { file }), done: "Version added" },
                { onSettled: () => (input.value = "") },
              );
            }}
          />
        )}
      </Field>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate({
            run: async () => {
              await addVersion(taskId, { link: websiteLink(link.trim()) });
              setLink("");
            },
            done: "Version added",
          });
        }}
      >
        <Field label="Or add a link">
          {(id) => (
            <div className="flex gap-2">
              <input
                id={id}
                required
                className={inputClass}
                placeholder="drive.google.com/…"
                value={link}
                onChange={(e) => setLink(e.target.value)}
              />
              <Button type="submit" disabled={save.isPending}>
                Add
              </Button>
            </div>
          )}
        </Field>
      </form>
      {save.isPending && (
        <p role="status" className="text-sm text-neutral-600">
          Saving…
        </p>
      )}
    </div>
  );
}

function Comments({ task }: { task: Task }) {
  const comments = useComments(task.id);
  const save = useSave();
  const [text, setText] = useState("");
  const [audience, setAudience] = useState("team");

  return (
    <Section title="Comments">
      <Loaded query={comments}>
        {(all) =>
          all.length === 0 ? (
            <Empty>No comments yet.</Empty>
          ) : (
            <ol className="mb-4 space-y-3 text-sm">
              {all.map((c) => (
                <li key={c.id} className="border-l-2 border-neutral-200 pl-3">
                  <p className="text-neutral-600">
                    {c.author_name}
                    {c.from_client && " (client)"} · {formatDateTime(c.created_at)}{" "}
                    {!c.is_internal && !c.from_client && <Pill>Client can see</Pill>}
                  </p>
                  <p className="whitespace-pre-wrap break-words">{c.body}</p>
                </li>
              ))}
            </ol>
          )
        }
      </Loaded>
      <form
        className="space-y-2"
        onSubmit={(e) => {
          e.preventDefault();
          const body = text.trim();
          if (!body) return;
          save.mutate({
            run: async () => {
              await insert("task_comments", {
                task_id: task.id,
                body,
                is_internal: audience === "team",
              });
              setText("");
            },
          });
        }}
      >
        <textarea
          aria-label="Comment"
          placeholder="Write a comment"
          rows={2}
          maxLength={4000}
          className={inputClass}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="flex gap-2">
          <Select
            aria-label="Who can see it"
            className="w-52"
            options={{ team: "Team only", client: "Team and client" }}
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
          />
          <Button type="submit" disabled={save.isPending || !text.trim()}>
            Comment
          </Button>
        </div>
      </form>
    </Section>
  );
}
