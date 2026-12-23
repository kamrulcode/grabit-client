import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { poishaToTaka } from "@/lib/format";

/** `GET /conversations` items. The API only returns the caller's own. */
export interface ApiConversation {
  _id: string;
  listingId: string | null;
  sellerId: string;
  listing: {
    _id: string;
    title: string;
    image: string | null;
    /** Integer poisha. */
    price: number;
    status: string;
  } | null;
  otherUser: {
    _id: string;
    name?: string;
    profileImage?: string;
    businessName?: string;
  } | null;
  lastMessage: { content: string; senderId: string; createdAt: string } | null;
  lastMessageAt: string;
  unreadCount: number;
}

/** Sent by the REST routes and by the `newMessage` socket event alike. */
export interface ApiMessage {
  _id: string;
  conversationId: string;
  senderId: string;
  content: string;
  readAt: string | null;
  createdAt: string;
}

export interface Conversation {
  id: string;
  sellerId: string;
  /** False for a chat that was never about a particular listing. */
  aboutListing: boolean;
  listing: {
    id: string;
    title: string;
    image: string;
    price: number;
    status: string;
  } | null;
  other: { id: string; name: string; image: string };
  preview: { text: string; senderId: string } | null;
  lastAt: string;
  unread: number;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: string;
  /** When the recipient read it. */
  readAt: string | null;
}

export function toConversation(input: ApiConversation): Conversation {
  const { listing, otherUser, lastMessage } = input;

  return {
    id: input._id,
    sellerId: input.sellerId,
    aboutListing: Boolean(input.listingId),
    listing: listing
      ? {
          id: listing._id,
          title: listing.title,
          image: listing.image ?? "",
          price: poishaToTaka(listing.price),
          status: listing.status === "active" ? "approved" : listing.status,
        }
      : null,
    other: {
      id: otherUser?._id ?? "",
      name: otherUser?.businessName || otherUser?.name || "Unknown user",
      image: otherUser?.profileImage ?? "",
    },
    preview: lastMessage
      ? { text: lastMessage.content, senderId: lastMessage.senderId }
      : null,
    lastAt: input.lastMessageAt,
    unread: input.unreadCount ?? 0,
  };
}

export function toMessage(input: ApiMessage): Message {
  return {
    id: input._id,
    conversationId: input.conversationId,
    senderId: input.senderId,
    content: input.content,
    createdAt: input.createdAt,
    readAt: input.readAt ?? null,
  };
}

export const CONVERSATIONS_PAGE = 20;
export const MESSAGES_PAGE = 50;
export const MESSAGE_MAX_LENGTH = 2000;

export const messagesService = {
  async conversations(page: number) {
    const { data, meta } = await api.list<ApiConversation>(
      endpoints.conversations.root,
      { query: { page, limit: CONVERSATIONS_PAGE } },
    );
    return { items: data.map(toConversation), totalPages: meta.totalPages ?? 1 };
  },

  async conversation(id: string) {
    return toConversation(
      await api.get<ApiConversation>(endpoints.conversations.item(id)),
    );
  },

  /** Page 1 is the newest; each page arrives oldest first. */
  async messages(id: string, page: number) {
    const { data, meta } = await api.list<ApiMessage>(
      endpoints.conversations.messages(id),
      { query: { page, limit: MESSAGES_PAGE } },
    );
    return { items: data.map(toMessage), totalPages: meta.totalPages ?? 1 };
  },

  async send(id: string, content: string) {
    return toMessage(
      await api.post<ApiMessage>(endpoints.conversations.messages(id), { content }),
    );
  },

  markRead: (id: string) => api.patch(endpoints.conversations.read(id)),

  async unreadCount(): Promise<number> {
    const data = await api.get<{ count?: number; unreadCount?: number }>(
      endpoints.conversations.unreadCount,
    );
    return data?.unreadCount ?? data?.count ?? 0;
  },

  /** Finds the conversation about a listing, or opens one. Returns its id. */
  async start(listingId: string): Promise<string> {
    const data = await api.post<ApiConversation>(endpoints.conversations.root, {
      listingId,
    });
    return data._id;
  },
};
