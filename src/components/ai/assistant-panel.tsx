"use client";

import { useEffect, useRef, useState, type FormEvent, type RefObject } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Loader2, RotateCcw, SendHorizontal, X } from "lucide-react";

import { AssistantMessage } from "@/components/ai/assistant-message";
import type { useAssistant } from "@/components/ai/use-assistant";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MESSAGE_MAX } from "@/lib/assistant/thread";

const PROMPTS = [
  "Used iPhone under ৳30,000 in Dhaka",
  "How do I become a seller?",
  "Is payment safe?",
];

/** The panel's contents; the dialog around it lives in the launcher. */
export function AssistantPanel({
  assistant,
  inputRef,
  onNavigate,
}: {
  assistant: ReturnType<typeof useAssistant>;
  inputRef: RefObject<HTMLTextAreaElement | null>;
  onNavigate: () => void;
}) {
  const { thread, pending } = assistant;
  const [draft, setDraft] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);

  // Bring the newest question to the top, so its reply is read from the start.
  useEffect(() => {
    const latest = list.current?.lastElementChild as HTMLElement | null;
    if (latest && scroller.current) scroller.current.scrollTop = latest.offsetTop - 16;
  }, [thread]);

  function submit(event?: FormEvent) {
    event?.preventDefault();
    if (assistant.send(draft)) setDraft("");
  }

  return (
    <>
      <header className="flex items-start gap-2 border-b border-line bg-surface px-4 py-3">
        <div className="min-w-0 flex-1">
          <Dialog.Title className="font-display text-base font-bold text-ink">
            Grabit Assistant
          </Dialog.Title>
          <Dialog.Description className="text-xs text-ink-500">
            Powered by AI — verify details with the seller
          </Dialog.Description>
        </div>
        {thread.length > 0 ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Start a new chat"
            onClick={() => {
              assistant.clear();
              inputRef.current?.focus();
            }}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
          </Button>
        ) : null}
        <Dialog.Close
          render={<Button type="button" variant="ghost" size="icon-sm" />}
          aria-label="Close assistant"
        >
          <X className="size-4" aria-hidden="true" />
        </Dialog.Close>
      </header>

      <div ref={scroller} className="relative flex-1 overflow-y-auto overscroll-contain p-4">
        {thread.length === 0 ? (
          <div className="flex min-h-full flex-col justify-end gap-3">
            <p className="text-sm text-ink-500">
              Tell me what you&apos;re looking for, or ask how Grabit works.
            </p>
            <ul aria-label="Suggested questions" className="flex flex-col items-start gap-2">
              {PROMPTS.map((prompt) => (
                <li key={prompt}>
                  <button
                    type="button"
                    onClick={() => {
                      assistant.send(prompt);
                      inputRef.current?.focus();
                    }}
                    className="rounded-full border border-line bg-surface px-3 py-1.5 text-left text-sm text-ink-700 hover:border-primary"
                  >
                    {prompt}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <ul ref={list} aria-live="polite" className="flex flex-col gap-5">
          {thread.map((exchange, index) => (
            <AssistantMessage
              key={exchange.id}
              exchange={exchange}
              onRetry={index === thread.length - 1 ? assistant.retry : undefined}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      </div>

      <form onSubmit={submit} className="border-t border-line bg-surface p-3">
        <div className="flex items-end gap-2">
          <Textarea
            ref={inputRef}
            value={draft}
            rows={1}
            maxLength={MESSAGE_MAX}
            readOnly={pending}
            aria-label="Message Grabit Assistant"
            placeholder="Ask about an item or Grabit"
            className="field-sizing-content max-h-28 min-h-11 flex-1 resize-none read-only:opacity-60"
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              // Enter sends; not while an input method is still composing.
              if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
              submit(event);
            }}
          />
          <Button
            type="submit"
            size="icon"
            className="size-11"
            aria-label="Send message"
            disabled={pending || !draft.trim()}
          >
            {pending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <SendHorizontal className="size-4" aria-hidden="true" />
            )}
          </Button>
        </div>
        {draft.length >= MESSAGE_MAX - 100 ? (
          <p className="mt-1 text-right text-xs text-ink-500">
            {draft.length}/{MESSAGE_MAX}
          </p>
        ) : null}
      </form>
    </>
  );
}
