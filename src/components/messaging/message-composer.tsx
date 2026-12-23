"use client";

import { useRef, useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MESSAGE_MAX_LENGTH } from "@/lib/api";
import { toUserMessage } from "@/lib/api/errors";

/** Enter sends; Shift+Enter adds a line. The draft survives a failed send. */
export function MessageComposer({ onSend }: { onSend: (content: string) => Promise<void> }) {
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  // State updates too late to stop a second submit in the same tick.
  const inFlight = useRef(false);
  const content = draft.trim();

  async function submit(event?: FormEvent) {
    event?.preventDefault();
    if (!content || inFlight.current) return;
    inFlight.current = true;
    setSending(true);
    try {
      await onSend(content);
      setDraft("");
    } catch (error) {
      toast.error(toUserMessage(error));
    } finally {
      inFlight.current = false;
      setSending(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex items-end gap-2 border-t border-line p-3">
      <Textarea
        aria-label="Message"
        placeholder="Write a message"
        rows={1}
        maxLength={MESSAGE_MAX_LENGTH}
        value={draft}
        readOnly={sending}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            void submit();
          }
        }}
        className="field-sizing-content max-h-32 min-h-10 flex-1 resize-none"
      />
      <Button type="submit" size="icon" aria-label="Send message" disabled={!content || sending}>
        <Send className="size-4" aria-hidden="true" />
      </Button>
    </form>
  );
}
