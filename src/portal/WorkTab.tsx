import { useState } from "react";
import { useSave } from "@/crm/data";
import { formatDateTime, formatDay } from "@/crm/format";
import { label, TASK_TYPES } from "@/crm/labels";
import { Button, Card, Empty, inputClass, Loaded, Pill, type Tone } from "@/crm/ui";
import VersionPreview from "@/crm/VersionPreview";
import { review, usePortalWork, type Company, type PortalTask } from "./data";

const STATUS: Record<string, [string, Tone]> = {
  client_approval: ["Needs your approval", "orange"],
  changes_requested: ["We're making changes", "blue"],
  approved: ["Approved", "green"],
  published: ["Published", "green"],
  done: ["Done", "green"],
};

export default function WorkTab({ company }: { company: Company }) {
  const work = usePortalWork(company.id);
  return (
    <Loaded query={work}>
      {(all) => {
        const waiting = all.filter((t) => t.status === "client_approval");
        const rest = all.filter((t) => t.status !== "client_approval");
        return (
          <>
            <h1 className="mb-3 text-xl font-semibold tracking-tight">Waiting for you</h1>
            {waiting.length === 0 ? (
              <Card>
                <Empty>Nothing needs your approval right now.</Empty>
              </Card>
            ) : (
              <div className="space-y-4">
                {waiting.map((t) => (
                  <Card key={t.id} className="p-4 sm:p-5">
                    <Heading task={t} />
                    <Details task={t} />
                    {company.can_approve ? (
                      <Decision taskId={t.id} />
                    ) : (
                      <p className="mt-4 text-sm text-neutral-600">
                        A colleague with approval rights needs to approve this.
                      </p>
                    )}
                  </Card>
                ))}
              </div>
            )}

            {rest.length > 0 && (
              <>
                <h2 className="mb-3 mt-8 text-xl font-semibold tracking-tight">Everything else</h2>
                <Card className="divide-y divide-neutral-200">
                  {rest.map((t) => (
                    <details key={t.id} className="p-4">
                      <summary className="cursor-pointer">
                        <span className="inline-block w-[calc(100%-1.5rem)] align-top">
                          <Heading task={t} />
                        </span>
                      </summary>
                      <Details task={t} />
                    </details>
                  ))}
                </Card>
              </>
            )}
          </>
        );
      }}
    </Loaded>
  );
}

function Heading({ task }: { task: PortalTask }) {
  const [text, tone] = STATUS[task.status];
  return (
    <span className="flex flex-wrap items-center justify-between gap-2">
      <span>
        <span className="block font-semibold">{task.title}</span>
        <span className="block text-sm text-neutral-600">
          {label(TASK_TYPES, task.deliverable_type)}
          {task.approved_at && `, approved ${formatDay(task.approved_at)}`}
        </span>
      </span>
      <Pill tone={tone}>{text}</Pill>
    </span>
  );
}

function Details({ task }: { task: PortalTask }) {
  return (
    <div className="mt-4 space-y-4 text-sm">
      <VersionPreview version={task.task_versions[0]} title={task.title} />
      {task.description && <p className="whitespace-pre-wrap break-words">{task.description}</p>}
      {task.task_comments.length > 0 && (
        <ol className="space-y-2">
          {task.task_comments.map((c) => (
            <li key={c.id} className="border-l-2 border-neutral-200 pl-3">
              <p className="text-neutral-600">
                {c.author_name}
                {!c.from_client && " (Lumen & Co)"} · {formatDateTime(c.created_at)}
              </p>
              <p className="whitespace-pre-wrap break-words">{c.body}</p>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

function Decision({ taskId }: { taskId: string }) {
  const save = useSave();
  const [asking, setAsking] = useState(false);
  const [feedback, setFeedback] = useState("");

  if (!asking) {
    return (
      <div className="mt-5 flex flex-wrap gap-2">
        <Button
          look="primary"
          disabled={save.isPending}
          onClick={() =>
            save.mutate({ run: () => review(taskId, true, ""), done: "Approved. Thank you!" })
          }
        >
          Approve
        </Button>
        <Button disabled={save.isPending} onClick={() => setAsking(true)}>
          Ask for changes
        </Button>
      </div>
    );
  }
  return (
    <form
      className="mt-5 space-y-2"
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate({ run: () => review(taskId, false, feedback), done: "Sent to the team" });
      }}
    >
      <label htmlFor={`feedback-${taskId}`} className="block text-sm font-medium">
        What should we change?
      </label>
      <textarea
        id={`feedback-${taskId}`}
        rows={3}
        required
        autoFocus
        maxLength={4000}
        className={inputClass}
        value={feedback}
        onChange={(e) => setFeedback(e.target.value)}
      />
      <div className="flex gap-2">
        <Button type="submit" look="primary" disabled={save.isPending}>
          Send
        </Button>
        <Button onClick={() => setAsking(false)}>Cancel</Button>
      </div>
    </form>
  );
}
