import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { sendTeamEmail } from "@/lib/email.functions";
import { useSave } from "./data";
import { Field, FormDialog, inputClass } from "./ui";

/** Writes and sends one email, then hands it back so it can be logged. */
export default function EmailDialog({
  to,
  greeting,
  draft,
  onSent,
  onClose,
}: {
  to: string;
  greeting: string;
  draft?: { subject: string; body: string };
  onSent: (subject: string, body: string) => Promise<unknown>;
  onClose: () => void;
}) {
  const send = useServerFn(sendTeamEmail);
  const save = useSave();
  const [subject, setSubject] = useState(draft?.subject ?? "");
  const [body, setBody] = useState(`Hi ${greeting},\n\n${draft?.body ?? ""}`);

  return (
    <FormDialog
      title={`Email ${to}`}
      description="Sent from the Lumen & Co Gmail address. Replies come to your inbox."
      submit="Send"
      busy={save.isPending}
      onClose={onClose}
      onSubmit={() =>
        save.mutate({
          run: async () => {
            await send({ data: { to, subject, body } });
            onClose();
            await onSent(subject, body);
          },
          done: "Email sent",
        })
      }
    >
      <Field label="Subject">
        {(id) => (
          <input
            id={id}
            className={inputClass}
            required
            maxLength={200}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
        )}
      </Field>
      <Field label="Message">
        {(id) => (
          <textarea
            id={id}
            className={inputClass}
            rows={draft ? 14 : 9}
            required
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
        )}
      </Field>
    </FormDialog>
  );
}
