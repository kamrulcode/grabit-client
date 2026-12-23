import type { Message } from "@/lib/api";
import { formatDate } from "@/lib/format";

/** Union by id (the socket can deliver a message twice), oldest first. */
export function mergeMessages(current: Message[], incoming: Message[]): Message[] {
  const byId = new Map(current.map((message) => [message.id, message]));
  for (const message of incoming) {
    const known = byId.get(message.id);
    // A copy fetched before the read receipt must not undo it.
    byId.set(message.id, { ...message, readAt: message.readAt ?? known?.readAt ?? null });
  }
  return [...byId.values()].sort(
    (a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id),
  );
}

const timeFormatter = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Dhaka",
});

export function formatTime(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "" : timeFormatter.format(date);
}

/** "Today", "Yesterday" or the date. */
export function dayLabel(iso: string, now: Date = new Date()): string {
  const day = formatDate(iso);
  if (day === formatDate(now.toISOString())) return "Today";
  if (day === formatDate(new Date(now.getTime() - 86_400_000).toISOString())) return "Yesterday";
  return day;
}
