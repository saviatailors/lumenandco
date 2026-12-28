import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { markChatRead, sendChat, useChatMessages, useSave, type Channel } from "./data";
import { formatDateTime } from "./format";
import { Button, Empty, inputClass, Loaded } from "./ui";

/** One conversation. The team's CRM and the client portal both use it. */
export default function ChatThread({
  channel,
  myId,
  empty,
  readOnly,
}: {
  channel: Channel;
  myId: string;
  empty: string;
  readOnly?: boolean;
}) {
  const messages = useChatMessages(channel);
  const queryClient = useQueryClient();
  const save = useSave();
  const [text, setText] = useState("");
  const bottom = useRef<HTMLDivElement>(null);
  const latest = messages.data?.at(-1)?.id;

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "nearest" });
    if (!latest || readOnly) return;
    markChatRead(channel)
      .then(() => queryClient.invalidateQueries({ queryKey: ["crm", "chat-channels"] }))
      .catch((err) => console.warn("Couldn't mark the chat as read:", err));
  }, [latest, channel, readOnly, queryClient]);

  const send = () => {
    const body = text.trim();
    if (!body || save.isPending) return;
    save.mutate({
      run: async () => {
        await sendChat(channel, body);
        setText("");
      },
    });
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <Loaded query={messages}>
          {(all) =>
            all.length === 0 ? (
              <Empty>{empty}</Empty>
            ) : (
              <ol className="space-y-3" aria-live="polite">
                {all.map((m) => {
                  const mine = m.author_id === myId;
                  return (
                    <li
                      key={m.id}
                      className={cn("flex flex-col", mine ? "items-end" : "items-start")}
                    >
                      <span className="mb-1 text-xs text-neutral-600">
                        {mine ? "You" : m.author_name}
                        {m.from_client && !mine && " (client)"} · {formatDateTime(m.created_at)}
                      </span>
                      <p
                        className={cn(
                          "max-w-[85%] whitespace-pre-wrap break-words rounded-xl px-3 py-2 text-sm",
                          mine ? "bg-[#c8370f] text-white" : "bg-neutral-100 text-neutral-900",
                        )}
                      >
                        {m.body}
                      </p>
                    </li>
                  );
                })}
              </ol>
            )
          }
        </Loaded>
        <div ref={bottom} />
      </div>
      {!readOnly && (
        <form
          className="flex items-end gap-2 border-t border-neutral-200 p-3"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <textarea
            aria-label="Message"
            placeholder="Write a message"
            rows={2}
            maxLength={4000}
            className={cn(inputClass, "resize-none")}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send();
              }
            }}
          />
          <Button type="submit" look="primary" disabled={save.isPending || !text.trim()}>
            <Send className="h-4 w-4" aria-hidden />
            <span className="sr-only">Send</span>
          </Button>
        </form>
      )}
    </div>
  );
}
