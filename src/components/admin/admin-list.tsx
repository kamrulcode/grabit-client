import { Suspense, type ReactNode } from "react";
import { Inbox, SearchX } from "lucide-react";

import { DataTable, type Column } from "@/components/admin/data-table";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { Pagination } from "@/components/shared/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { ADMIN_PAGE_SIZE, adminHref } from "@/lib/admin/filters";
import type { Page } from "@/lib/api";
import type { QueryParams } from "@/lib/api/types";
import { apiSessionOptions } from "@/lib/dashboard/api-session";
import { loadSection } from "@/lib/dashboard/load";

type Options = Awaited<ReturnType<typeof apiSessionOptions>>;
type Row<R extends Page<unknown>> = R["rows"][number];

interface Props<R extends Page<unknown>> {
  /** Plural, for headings and empty states: "users". */
  noun: string;
  basePath: string;
  filters: { page: number };
  /** A service read, and the query to give it. */
  load: (query: QueryParams, options: Options) => Promise<R>;
  query: QueryParams;
  columns: Column<Row<R>>[];
  rowKey: (row: Row<R>) => string;
  /** Totals the server sent alongside the rows. */
  header?: (result: R) => ReactNode;
  /** Shown when nothing at all is there, with no filter in play. */
  emptyTitle: string;
}

async function Results<R extends Page<unknown>>({
  noun,
  basePath,
  filters,
  load,
  query,
  columns,
  rowKey,
  header,
  emptyTitle,
}: Props<R>) {
  const result = await loadSection(async () => load(query, await apiSessionOptions()));

  if (result.status === "error") {
    return <ErrorState description={`We couldn't load the ${noun}. Please try again.`} />;
  }
  if (result.status === "unavailable") {
    return (
      <EmptyState
        icon={Inbox}
        title="Not available yet"
        description={`The Grabit server doesn't provide ${noun} here yet.`}
      />
    );
  }

  const { rows, total, totalPages } = result.data;
  const filtered = adminHref(basePath, filters) !== basePath || filters.page > 1;

  return (
    <>
      {header?.(result.data)}
      {rows.length === 0 ? (
        filters.page > 1 && total > 0 ? (
          <EmptyState
            icon={Inbox}
            title="Nothing on this page"
            description="The list is shorter than it was."
            action={{ label: "Back to page 1", href: adminHref(basePath, filters) }}
          />
        ) : filtered ? (
          <EmptyState
            icon={SearchX}
            title={`No ${noun} match`}
            description="Try another search or filter."
            action={{ label: "Clear filters", href: basePath }}
          />
        ) : (
          <EmptyState icon={Inbox} title={emptyTitle} description="There is nothing to do here." />
        )
      ) : (
        <>
          <DataTable label={noun} columns={columns} rows={rows} rowKey={rowKey} />
          <Pagination
            label={`${noun} pages`}
            className="pt-6"
            page={filters.page}
            limit={ADMIN_PAGE_SIZE}
            total={total}
            totalPages={totalPages}
            hrefFor={(page) => adminHref(basePath, filters, { page })}
          />
        </>
      )}
    </>
  );
}

/** One server-filtered, server-paginated admin list with all its states. */
export function AdminList<R extends Page<unknown>>(props: Props<R>) {
  return (
    <Suspense
      key={adminHref(props.basePath, props.filters, { page: props.filters.page })}
      fallback={
        <div role="status" aria-label={`Loading ${props.noun}`} className="flex flex-col gap-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-14" />
          ))}
        </div>
      }
    >
      <Results {...props} />
    </Suspense>
  );
}
