import { useState } from "react";
import { useSave } from "../data";
import { Button, inputClass, Select } from "../ui";

/** Records a call, message or note that happened outside the CRM. */
export default function LogForm({
  channels,
  onLog,
}: {
  channels: Record<string, string>;
  onLog: (channel: string, text: string) => Promise<unknown>;
}) {
  const save = useSave();
  const [channel, setChannel] = useState("note");
  const [text, setText] = useState("");

  return (
    <form
      className="space-y-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim()) return;
        save.mutate({
          run: async () => {
            await onLog(channel, text.trim());
            setText("");
          },
        });
      }}
    >
      <textarea
        aria-label="What happened"
        placeholder="What happened?"
        rows={2}
        className={inputClass}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <div className="flex justify-end gap-2">
        <Select
          aria-label="Type"
          className="w-36"
          options={channels}
          value={channel}
          onChange={(e) => setChannel(e.target.value)}
        />
        <Button type="submit" disabled={save.isPending}>
          Add to history
        </Button>
      </div>
    </form>
  );
}
