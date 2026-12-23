"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { useMessaging } from "@/components/messaging/messaging-provider";
import { isApiError, messagesService, type Conversation } from "@/lib/api";

interface State {
  status: "loading" | "ok" | "error" | "unavailable";
  items: Conversation[];
  pages: number;
  totalPages: number;
}

function merge(current: Conversation[], fresh: Conversation[]) {
  const byId = new Map(current.map((item) => [item.id, item]));
  for (const item of fresh) byId.set(item.id, item);
  return [...byId.values()].sort((a, b) => b.lastAt.localeCompare(a.lastAt));
}

/** The inbox list, re-read whenever something happens in any conversation. */
export function useConversations() {
  const messaging = useMessaging();
  const subscribe = messaging?.subscribe;
  const [state, setState] = useState<State>({
    status: "loading",
    items: [],
    pages: 1,
    totalPages: 1,
  });
  const busy = useRef(false);
  const stale = useRef(false);

  const refresh = useCallback(function run(): Promise<void> {
    // A burst of events becomes one more read after the current one.
    if (busy.current) {
      stale.current = true;
      return Promise.resolve();
    }
    busy.current = true;

    return messagesService
      .conversations(1)
      .then(
        ({ items, totalPages }) =>
          setState((current) => ({
            ...current,
            status: "ok",
            items: merge(current.items, items),
            totalPages,
          })),
        (error: unknown) => {
          const status = isApiError(error) && error.status === 404 ? "unavailable" : "error";
          // Keep a list that already loaded.
          setState((current) => (current.status === "ok" ? current : { ...current, status }));
        },
      )
      .then(() => {
        busy.current = false;
        if (!stale.current) return;
        stale.current = false;
        return run();
      });
  }, []);

  useEffect(() => {
    void refresh();
    return subscribe?.(() => void refresh());
  }, [refresh, subscribe]);

  function retry() {
    setState((current) => ({ ...current, status: "loading" }));
    void refresh();
  }

  async function loadMore() {
    const page = state.pages + 1;
    const { items, totalPages } = await messagesService.conversations(page);
    setState((current) => ({
      ...current,
      items: merge(current.items, items),
      pages: page,
      totalPages,
    }));
  }

  return { ...state, hasMore: state.pages < state.totalPages, refresh, retry, loadMore };
}
