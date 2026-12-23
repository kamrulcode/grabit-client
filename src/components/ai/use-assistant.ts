"use client";

import { useRef, useState } from "react";

import { assistantFallback, assistantService } from "@/lib/api";
import {
  MESSAGE_MAX,
  describeFailure,
  toHistory,
  type Exchange,
} from "@/lib/assistant/thread";

/** The conversation, held in memory only (docs/12 §6.4). */
export function useAssistant() {
  const [thread, setThread] = useState<Exchange[]>([]);
  const nextId = useRef(0);
  /** The request in flight. A second one cannot be queued behind it. */
  const pendingId = useRef<number | null>(null);

  async function ask(id: number, question: string, earlier: Exchange[]) {
    pendingId.current = id;
    // A cleared conversation has no such id left, so a late reply is dropped.
    const settle = (result: Partial<Exchange>) =>
      setThread((current) =>
        current.map((item) => (item.id === id ? { ...item, ...result } : item)),
      );

    try {
      const answer = await assistantService.chat(question, toHistory(earlier));
      settle({ status: "done", answer });
    } catch (error) {
      settle({
        status: "error",
        answer: assistantFallback(error),
        failure: describeFailure(error),
      });
    } finally {
      if (pendingId.current === id) pendingId.current = null;
    }
  }

  function blank(id: number, question: string): Exchange {
    return { id, question, status: "pending", answer: null, failure: null };
  }

  return {
    thread,
    pending: thread.some((item) => item.status === "pending"),
    /** `false` when nothing was sent, so the draft can be kept. */
    send(message: string) {
      const question = message.trim().slice(0, MESSAGE_MAX);
      if (!question || pendingId.current !== null) return false;

      const id = ++nextId.current;
      setThread([...thread, blank(id, question)]);
      void ask(id, question, thread);
      return true;
    },
    /** Asks the latest question again, in place. */
    retry() {
      const last = thread.at(-1);
      if (!last || pendingId.current !== null) return;

      const earlier = thread.slice(0, -1);
      setThread([...earlier, blank(last.id, last.question)]);
      void ask(last.id, last.question, earlier);
    },
    clear() {
      pendingId.current = null;
      setThread([]);
    },
  };
}
