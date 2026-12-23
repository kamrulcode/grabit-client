import type { Metadata } from "next";
import Link from "next/link";

import { AdminList } from "@/components/admin/admin-list";
import { FilterBar } from "@/components/admin/filter-bar";
import { ListingActions } from "@/components/admin/listing-actions";
import { StatusBadge } from "@/components/shared/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { ADMIN_PAGE_SIZE, parseFilters, type Params } from "@/lib/admin/filters";
import { adminService } from "@/lib/api";
import { requireRole } from "@/lib/auth-guard";
import { apiSessionOptions } from "@/lib/dashboard/api-session";
import { loadSection } from "@/lib/dashboard/load";
import { formatDate, formatTaka } from "@/lib/format";

export const metadata: Metadata = { title: "Manage listings" };

const PATH = "/dashboard/admin/listings";
const STATUSES = ["pending", "approved", "rejected", "sold", "all"] as const;

/** Manage Listings — docs/05 §36. */
export default async function AdminListingsPage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  await requireRole("admin", PATH);
  const filters = parseFilters(await searchParams, {
    status: STATUSES,
    search: "text",
    category: "id",
    sellerId: "id",
    sort: ["newest", "price-asc", "price-desc", "popular"],
  });
  const status = filters.status ?? "pending";

  const categories = await loadSection(async () =>
    adminService.categories({ limit: 100 }, await apiSessionOptions()),
  );
  // The counts come with any page of the list, under the same filters.
  const counts = await loadSection(async () =>
    adminService.listings({ ...filters, status, page: 1, limit: 1 }, await apiSessionOptions()),
  );
  const count = (key: string) => (counts.status === "ok" ? counts.data.statusCounts[key] : undefined);

  return (
    <div className="flex flex-col gap-5">
      <FilterBar
        basePath={PATH}
        filters={filters}
        keep={["status", "sellerId"]}
        tabs={STATUSES.map((value) => ({
          label: value === "all" ? "All" : value[0].toUpperCase() + value.slice(1),
          set: { status: value === "pending" ? undefined : value },
          active: status === value,
          count: value === "all" ? undefined : count(value),
        }))}
        fields={[
          { kind: "search", name: "search", label: "Search listings" },
          {
            kind: "select",
            name: "category",
            label: "Category",
            any: "All categories",
            options:
              categories.status === "ok"
                ? categories.data.rows.map((c) => ({ value: c.id, label: c.name }))
                : [],
          },
          {
            kind: "select",
            name: "sort",
            label: "Sort",
            any: "Default order",
            options: [
              { value: "newest", label: "Newest" },
              { value: "price-asc", label: "Price: low to high" },
              { value: "price-desc", label: "Price: high to low" },
              { value: "popular", label: "Most viewed" },
            ],
          },
        ]}
      />

      {filters.sellerId ? (
        <p className="text-sm text-ink-500">Showing one seller’s listings. Clear to see everyone’s.</p>
      ) : null}

      <AdminList
        noun="listings"
        emptyTitle={status === "pending" ? "No listings waiting for review" : "No listings here"}
        basePath={PATH}
        filters={filters}
        load={adminService.listings}
        query={{ ...filters, status, limit: ADMIN_PAGE_SIZE }}
        rowKey={(l) => l.id}
        columns={[
          {
            header: "Listing",
            wide: true,
            cell: (l) => (
              <>
                <Link href={`${PATH}/${l.id}`} className="font-medium hover:text-primary hover:underline">
                  {l.title}
                </Link>
                <span className="block text-xs text-ink-500">
                  {[l.sellerName, l.categoryName].filter(Boolean).join(" · ")}
                </span>
              </>
            ),
          },
          { header: "Price", cell: (l) => <span className="whitespace-nowrap font-mono">{formatTaka(l.price)}</span> },
          {
            header: "Status",
            cell: (l) => (
              <span className="inline-flex flex-wrap justify-end gap-1">
                <StatusBadge status={l.status} />
                {l.isFeatured ? <StatusBadge status="confirmed" label="Featured" /> : null}
              </span>
            ),
          },
          { header: "Listed", cell: (l) => formatDate(l.createdAt) },
          {
            header: "Actions",
            wide: true,
            cell: (l) => (
              <div className="flex flex-wrap justify-end gap-2 xl:justify-start">
                <Link href={`${PATH}/${l.id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
                  Review
                </Link>
                <ListingActions listing={l} />
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
