import { Bell } from "lucide-react";

import { SectionProblem } from "@/components/dashboard/section-problem";
import { EmptyState } from "@/components/feedback/empty-state";
import { NotificationList } from "@/components/notifications/notification-list";
import { Pagination } from "@/components/shared/pagination";
import { notificationsService } from "@/lib/api";
import { apiSessionOptions } from "@/lib/dashboard/api-session";
import { loadSection } from "@/lib/dashboard/load";

const PAGE_SIZE = 15;

/** The same center for every role; only its address differs. */
export async function NotificationCenter({
  path,
  searchParams,
}: {
  path: string;
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const page = Math.max(1, Math.trunc(Number((await searchParams).page)) || 1);
  const result = await loadSection(async () =>
    notificationsService.list(page, PAGE_SIZE, await apiSessionOptions()),
  );

  if (result.status !== "ok") {
    return <SectionProblem status={result.status} icon={Bell} what="notifications" />;
  }

  const { items, total, totalPages } = result.data;

  if (items.length === 0) {
    return page > 1 ? (
      <EmptyState
        icon={Bell}
        title="Nothing on this page"
        action={{ label: "Back to page 1", href: path }}
      />
    ) : (
      <EmptyState
        icon={Bell}
        title="No notifications yet"
        description="Updates about your orders, payments, listings and seller application appear here."
        action={{ label: "Browse listings", href: "/listings" }}
      />
    );
  }

  return (
    <>
      <NotificationList items={items} />
      {totalPages > 1 ? (
        <Pagination
          label="Notification pages"
          className="mt-6 pt-4"
          page={page}
          limit={PAGE_SIZE}
          total={total}
          totalPages={totalPages}
          hrefFor={(next) => (next > 1 ? `${path}?page=${next}` : path)}
        />
      ) : null}
    </>
  );
}
