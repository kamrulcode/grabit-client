"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { io, type Socket } from "socket.io-client";

import { messagesService, toMessage, type ApiMessage, type Message } from "@/lib/api";
import { clearAccessToken, getAccessToken } from "@/lib/api/token";
import { env } from "@/lib/env";

export type MessagingEvent =
  | { type: "message"; message: Message }
  | { type: "read"; conversationId: string; readerId: string }
  /** Something may have been missed; read again. */
  | { type: "resync" };

type Listener = (event: MessagingEvent) => void;

interface Messaging {
  userId: string;
  /** Null until the first connection attempt settles. */
  live: boolean | null;
  unread: number;
  refreshUnread: () => void;
  subscribe: (listener: Listener) => () => void;
  /** Watch a conversation, for read receipts. Returns the undo. */
  join: (conversationId: string) => () => void;
}

const MessagingContext = createContext<Messaging | null>(null);

const RETRY_MS = 10_000;
const POLL_MS = 15_000;

/**
 * One Socket.IO connection for the buyer and seller dashboard. The server
 * authenticates it with the same token as REST and only delivers the user's
 * own conversations. While it is down, the same data is polled instead.
 */
export function MessagingProvider({
  userId,
  children,
}: {
  userId: string;
  children: ReactNode;
}) {
  const [live, setLive] = useState<boolean | null>(null);
  const [unread, setUnread] = useState(0);
  const socketRef = useRef<Socket | null>(null);
  const listeners = useRef(new Set<Listener>());
  const rooms = useRef(new Set<string>());

  const refreshUnread = useCallback(() => {
    // A badge is not worth an error message.
    messagesService.unreadCount().then(setUnread).catch(() => {});
  }, []);

  useEffect(() => {
    const emit = (event: MessagingEvent) =>
      listeners.current.forEach((listener) => listener(event));

    const socket = io(new URL(env.apiBaseUrl).origin, {
      auth: (done) => {
        void getAccessToken().then((token) => done({ token }));
      },
    });
    socketRef.current = socket;

    let retry: ReturnType<typeof setTimeout> | undefined;
    // socket.io gives up on its own when the server refuses or drops us.
    function reconnectLater() {
      clearTimeout(retry);
      retry = setTimeout(() => socket.connect(), RETRY_MS);
    }

    socket.on("connect", () => {
      setLive(true);
      rooms.current.forEach((conversationId) =>
        socket.emit("joinConversation", { conversationId }),
      );
      refreshUnread();
      emit({ type: "resync" });
    });
    socket.on("disconnect", (reason) => {
      setLive(false);
      if (reason === "io server disconnect") reconnectLater();
    });
    socket.on("connect_error", () => {
      setLive(false);
      if (!socket.active) {
        clearAccessToken();
        reconnectLater();
      }
    });
    socket.on("newMessage", (message: ApiMessage) => {
      emit({ type: "message", message: toMessage(message) });
      refreshUnread();
    });
    socket.on("messagesRead", (event: { conversationId: string; readerId: string }) =>
      emit({ type: "read", ...event }),
    );

    const poll = setInterval(() => {
      if (socket.connected || document.visibilityState !== "visible") return;
      refreshUnread();
      emit({ type: "resync" });
    }, POLL_MS);
    refreshUnread();

    return () => {
      clearInterval(poll);
      clearTimeout(retry);
      socket.removeAllListeners();
      socket.disconnect();
      socketRef.current = null;
    };
  }, [refreshUnread]);

  const subscribe = useCallback((listener: Listener) => {
    listeners.current.add(listener);
    return () => {
      listeners.current.delete(listener);
    };
  }, []);

  const join = useCallback((conversationId: string) => {
    const joined = rooms.current;
    joined.add(conversationId);
    // When offline, the connect handler joins instead.
    if (socketRef.current?.connected) {
      socketRef.current.emit("joinConversation", { conversationId });
    }
    return () => {
      joined.delete(conversationId);
      socketRef.current?.emit("leaveConversation", { conversationId });
    };
  }, []);

  return (
    <MessagingContext value={{ userId, live, unread, refreshUnread, subscribe, join }}>
      {children}
    </MessagingContext>
  );
}

/** Null outside the buyer and seller dashboard, e.g. for admins. */
export function useMessaging() {
  return useContext(MessagingContext);
}
