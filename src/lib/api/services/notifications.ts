import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { RequestOptions } from "@/lib/api/types";

type ReadOptions = Omit<RequestOptions, "method" | "body" | "query">;

/** Wire shape — docs/07 §3 (notifications). */
export interface ApiNotification {
  _id: string;
  type?: string;
  title: string;
  message: string;
  link?: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface Notification {
  id: string;
  /** e.g. `price_drop` (docs/07 §3). */
  type: string | null;
  title: string;
  message: string;
  /** In-app path only; anything else is dropped. */
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

export function toNotification(input: ApiNotification): Notification {
  // The API links reviews to a page that has no counterpart here.
  const link = input.link === "/dashboard/seller/reviews" ? "" : (input.link ?? "");

  return {
    id: input._id,
    type: input.type ?? null,
    title: input.title,
    message: input.message,
    link: link.startsWith("/") && !link.startsWith("//") ? link : null,
    isRead: input.isRead,
    createdAt: input.createdAt,
  };
}

export const notificationsService = {
  async recent(limit = 5, options?: ReadOptions): Promise<Notification[]> {
    const result = await api.list<ApiNotification>(endpoints.notifications.root, {
      ...options,
      query: { limit },
    });
    return result.data.map(toNotification);
  },

  async list(page: number, limit: number, options?: ReadOptions) {
    const result = await api.list<ApiNotification>(endpoints.notifications.root, {
      ...options,
      query: { page, limit },
    });
    return {
      items: result.data.map(toNotification),
      total: result.meta.total,
      totalPages: result.meta.totalPages,
    };
  },

  /** Null when the response carries no recognisable count. */
  async unreadCount(options?: ReadOptions): Promise<number | null> {
    const data = await api.get<{ count?: number; unreadCount?: number }>(
      endpoints.notifications.unreadCount,
      options,
    );
    return data?.unreadCount ?? data?.count ?? null;
  },

  markRead: (id: string) => api.patch(endpoints.notifications.read(id)),
  markAllRead: () => api.patch(endpoints.notifications.readAll),
};
