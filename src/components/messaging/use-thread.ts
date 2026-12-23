"use client";

import { useCallback, useEffect, useState } from "react";

import { useMessaging } from "@/components/messaging/messaging-provider";
import {
  isApiError,
  messagesService,
  type Conversation,
  type Message,
} from "@/lib/api";
import { mergeMessages } from "@/lib/messaging";

interface State {
  status: "loading" | "ok" | "error" | "denied";
  conversation: Conversation | null;
  messages: Message[];
  /** Pages of history read, counting from the newest. */
  pages: number;
  totalPages: number;
}

const INITIAL: State = {
  status: "loading",
  conversation: null,
  messages: [],
  pages: 1,
  totalPages: 1,
};

/**
 * One open conversation. Mount it with `key={id}` so another conversation
 * starts from nothing. `onChange` fires when the inbox list is out of date.
 */
export function useThread(id: string, onChange: () => void) {
  const messaging = useMessaging()!;
  const { userId, subscribe, join, refreshUnread } = messaging;
  const [state, setState] = useState<State>(INITIAL);

  const load = useCallback(
    () =>
      Promise.all([
        messagesService.conversation(id),
        messagesService.messages(id, 1),
      ]).then(
        ([conversation, latest]) =>
          setState((current) => {
            // Too much was missed to join up: keep only what was just read.
            const gap =
              current.messages.length > 0 &&
              latest.totalPages > 1 &&
              !latest.items.some((item) => current.messages.some((known) => known.id === item.id));
            return {
              status: "ok",
              conversation,
              messages: mergeMessages(gap ? [] : current.messages, latest.items),
              pages: gap ? 1 : current.pages,
              totalPages: latest.totalPages,
            };
          }),
        (error: unknown) => {
          // The API answers 403 to anyone who is not one of the two people.
          const denied = isApiError(error) && [403, 404, 422].includes(error.status);
          setState((current) =>
            current.status === "ok" && !denied
              ? current
              : { ...INITIAL, status: denied ? "denied" : "error" },
          );
        },
      ),
    [id],
  );

  useEffect(() => {
    void load();
    const leave = join(id);
    const unsubscribe = subscribe((event) => {
      if (event.type === "resync") void load();
      else if (event.type === "message" && event.message.conversationId === id) {
        setState((current) => ({
          ...current,
          messages: mergeMessages(current.messages, [event.message]),
        }));
      } else if (event.type === "read" && event.conversationId === id && event.readerId !== userId) {
        const readAt = new Date().toISOString();
        setState((current) => ({
          ...current,
          messages: current.messages.map((message) =>
            message.senderId === userId && !message.readAt ? { ...message, readAt } : message,
          ),
        }));
      }
    });
    return () => {
      unsubscribe();
      leave();
    };
  }, [id, userId, load, join, subscribe]);

  /** When the newest message still to be read was sent. */
  const unreadUpTo = state.messages
    .filter((message) => message.senderId !== userId && !message.readAt)
    .at(-1)?.createdAt;

  // Read only once it is actually on screen.
  useEffect(() => {
    if (!unreadUpTo) return;
    const upTo = unreadUpTo;
    let active = true;

    async function markRead() {
      if (document.visibilityState !== "visible") return;
      try {
        await messagesService.markRead(id);
      } catch {
        return; // Tried again when the tab is next shown.
      }
      refreshUnread();
      onChange();
      if (!active) return;
      const readAt = new Date().toISOString();
      setState((current) => ({
        ...current,
        messages: current.messages.map((message) =>
          // Anything newer arrived after the request; it is marked next.
          message.senderId !== userId && !message.readAt && message.createdAt <= upTo
            ? { ...message, readAt }
            : message,
        ),
      }));
    }

    void markRead();
    document.addEventListener("visibilitychange", markRead);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", markRead);
    };
  }, [unreadUpTo, id, userId, refreshUnread, onChange]);

  async function send(content: string) {
    const message = await messagesService.send(id, content);
    setState((current) => ({
      ...current,
      messages: mergeMessages(current.messages, [message]),
    }));
    onChange();
  }

  async function loadEarlier() {
    const page = state.pages + 1;
    const older = await messagesService.messages(id, page);
    setState((current) => ({
      ...current,
      messages: mergeMessages(current.messages, older.items),
      pages: page,
      totalPages: older.totalPages,
    }));
  }

  function retry() {
    setState(INITIAL);
    void load();
  }

  return {
    ...state,
    userId,
    hasEarlier: state.pages < state.totalPages,
    send,
    loadEarlier,
    retry,
  };
}
