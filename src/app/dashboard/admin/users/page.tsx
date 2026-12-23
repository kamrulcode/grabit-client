import type { Metadata } from "next";

import { AdminList } from "@/components/admin/admin-list";
import { FilterBar } from "@/components/admin/filter-bar";
import { AccountBadge, UserActions, UserCell } from "@/components/admin/user-parts";
import { ADMIN_PAGE_SIZE, parseFilters, type Params } from "@/lib/admin/filters";
import { adminService } from "@/lib/api";
import { requireRole } from "@/lib/auth-guard";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Manage users" };

const PATH = "/dashboard/admin/users";

/** Manage Users — docs/05 §34. */
export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const admin = await requireRole("admin", PATH);
  const filters = parseFilters(await searchParams, {
    search: "text",
    role: ["user", "seller", "admin"],
    isBanned: ["true", "false"],
  });

  return (
    <div className="flex flex-col gap-5">
      <FilterBar
        basePath={PATH}
        filters={filters}
        fields={[
          { kind: "search", name: "search", label: "Search by name or email" },
          {
            kind: "select",
            name: "role",
            label: "Role",
            fallback: "user",
            options: [
              { value: "user", label: "Buyers" },
              { value: "seller", label: "Sellers" },
              { value: "admin", label: "Admins" },
            ],
          },
          {
            kind: "select",
            name: "isBanned",
            label: "Account status",
            any: "Active and banned",
            options: [
              { value: "false", label: "Active" },
              { value: "true", label: "Banned" },
            ],
          },
        ]}
      />
      <AdminList
        noun="users"
        emptyTitle="No users yet"
        basePath={PATH}
        filters={filters}
        load={adminService.users}
        query={{ ...filters, limit: ADMIN_PAGE_SIZE }}
        header={({ total }) => (
          <p className="text-sm text-ink-500">
            <span className="font-mono text-ink">{total}</span> accounts
          </p>
        )}
        rowKey={(user) => user.id}
        columns={[
          { header: "Name", wide: true, cell: (u) => <UserCell user={u} href={`${PATH}/${u.id}`} /> },
          { header: "Role", cell: (u) => <span className="capitalize">{u.role === "user" ? "buyer" : u.role}</span> },
          { header: "Status", cell: (u) => <AccountBadge banned={u.isBanned} /> },
          { header: "Orders", cell: (u) => <span className="font-mono">{u.orderCount ?? "—"}</span> },
          { header: "Joined", cell: (u) => (u.createdAt ? formatDate(u.createdAt) : "—") },
          { header: "Actions", wide: true, cell: (u) => <UserActions user={u} selfId={admin.id} /> },
        ]}
      />
    </div>
  );
}
