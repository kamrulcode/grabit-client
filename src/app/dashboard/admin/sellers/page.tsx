import type { Metadata } from "next";
import Link from "next/link";

import { AdminAction } from "@/components/admin/admin-action";
import { AdminList } from "@/components/admin/admin-list";
import { FilterBar } from "@/components/admin/filter-bar";
import { AccountBadge, SellerStatusBadge, UserActions, UserCell } from "@/components/admin/user-parts";
import { StatusBadge } from "@/components/shared/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { ADMIN_PAGE_SIZE, parseFilters, type Params } from "@/lib/admin/filters";
import { adminService } from "@/lib/api";
import { requireRole } from "@/lib/auth-guard";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Manage sellers" };

const PATH = "/dashboard/admin/sellers";

/**
 * Applications and seller accounts are different records: an applicant is not
 * a seller until approved, so each tab reads the one that holds it.
 */
const VIEWS = [
  { id: "pending", label: "Pending applications" },
  { id: "rejected", label: "Rejected applications" },
  { id: "all", label: "All sellers" },
  { id: "approved", label: "Approved" },
  { id: "suspended", label: "Suspended" },
] as const;

/** Manage Sellers — docs/05 §35. */
export default async function AdminSellersPage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const admin = await requireRole("admin", PATH);
  const filters = parseFilters(await searchParams, {
    view: VIEWS.map((v) => v.id),
    search: "text",
  });
  const view = filters.view ?? "pending";
  const applications = view === "pending" || view === "rejected";

  return (
    <div className="flex flex-col gap-5">
      <FilterBar
        basePath={PATH}
        filters={filters}
        keep={["view"]}
        tabs={VIEWS.map((v) => ({
          label: v.label,
          set: { view: v.id === "pending" ? undefined : v.id },
          active: view === v.id,
        }))}
        fields={[{ kind: "search", name: "search", label: "Search by name or email" }]}
      />

      {applications ? (
        <AdminList
          noun="applications"
          emptyTitle={view === "pending" ? "All caught up: no applications waiting" : "No rejected applications"}
          basePath={PATH}
          filters={filters}
          load={adminService.applications}
          query={{ status: view, search: filters.search, page: filters.page, limit: ADMIN_PAGE_SIZE }}
          rowKey={(a) => a.id}
          columns={[
            {
              header: "Business",
              wide: true,
              cell: (a) => (
                <>
                  <span className="font-medium">{a.businessName}</span>
                  <span className="block break-all text-xs text-ink-500">
                    {[a.applicantName, a.applicantEmail].filter(Boolean).join(" · ")}
                  </span>
                </>
              ),
            },
            { header: "Status", cell: (a) => <StatusBadge status={a.status} /> },
            { header: "Applied", cell: (a) => formatDate(a.createdAt) },
            {
              header: "Actions",
              wide: true,
              cell: (a) => (
                <div className="flex flex-wrap justify-end gap-2 xl:justify-start">
                  <Link href={`${PATH}/applications/${a.id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
                    Review
                  </Link>
                  {a.status === "pending" ? (
                    <>
                      <AdminAction kind="approveApplication" id={a.id} name={a.businessName} />
                      <AdminAction kind="rejectApplication" id={a.id} name={a.businessName} />
                    </>
                  ) : null}
                </div>
              ),
            },
          ]}
        />
      ) : (
        <AdminList
          noun="sellers"
          emptyTitle="No sellers here yet"
          basePath={PATH}
          filters={filters}
          load={adminService.users}
          query={{
            role: "seller",
            sellerStatus: view === "all" ? undefined : view,
            search: filters.search,
            page: filters.page,
            limit: ADMIN_PAGE_SIZE,
          }}
          rowKey={(u) => u.id}
          columns={[
            { header: "Seller", wide: true, cell: (u) => <UserCell user={u} href={`/dashboard/admin/users/${u.id}`} /> },
            { header: "Business", cell: (u) => u.businessName ?? "—" },
            { header: "Seller status", cell: (u) => <SellerStatusBadge status={u.sellerStatus} /> },
            { header: "Account", cell: (u) => <AccountBadge banned={u.isBanned} /> },
            { header: "Joined", cell: (u) => (u.createdAt ? formatDate(u.createdAt) : "—") },
            { header: "Actions", wide: true, cell: (u) => <UserActions user={u} selfId={admin.id} /> },
          ]}
        />
      )}
    </div>
  );
}
