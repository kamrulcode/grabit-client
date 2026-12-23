import type { Metadata } from "next";

import { AdminAction } from "@/components/admin/admin-action";
import { AdminList } from "@/components/admin/admin-list";
import { FilterBar } from "@/components/admin/filter-bar";
import { StatusBadge } from "@/components/shared/status-badge";
import { ADMIN_PAGE_SIZE, parseFilters, type Params } from "@/lib/admin/filters";
import { adminService } from "@/lib/api";
import { requireRole } from "@/lib/auth-guard";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Manage categories" };

const PATH = "/dashboard/admin/categories";

/** Manage Categories — docs/05 §37. */
export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  await requireRole("admin", PATH);
  const filters = parseFilters(await searchParams, {
    search: "text",
    isActive: ["true", "false"],
  });

  return (
    <div className="flex flex-col gap-5">
      <div className="flex justify-end">
        <AdminAction kind="createCategory" initial={{ isActive: "true" }} />
      </div>
      <FilterBar
        basePath={PATH}
        filters={filters}
        fields={[
          { kind: "search", name: "search", label: "Search by name" },
          {
            kind: "select",
            name: "isActive",
            label: "Status",
            any: "Active and inactive",
            options: [
              { value: "true", label: "Active" },
              { value: "false", label: "Inactive" },
            ],
          },
        ]}
      />
      <AdminList
        noun="categories"
        emptyTitle="No categories yet"
        basePath={PATH}
        filters={filters}
        load={adminService.categories}
        query={{ ...filters, limit: ADMIN_PAGE_SIZE }}
        rowKey={(c) => c.id}
        columns={[
          {
            header: "Category",
            wide: true,
            cell: (c) => (
              <>
                <span className="font-medium">{c.name}</span>
                <span className="block max-w-sm text-xs text-ink-500">{c.description}</span>
              </>
            ),
          },
          { header: "Status", cell: (c) => <StatusBadge status={c.isActive ? "approved" : "cancelled"} label={c.isActive ? "Active" : "Inactive"} /> },
          { header: "Live listings", cell: (c) => <span className="font-mono">{c.listingCount}</span> },
          { header: "Created", cell: (c) => (c.createdAt ? formatDate(c.createdAt) : "—") },
          {
            header: "Actions",
            wide: true,
            cell: (c) => (
              <div className="flex flex-wrap justify-end gap-2 xl:justify-start">
                <AdminAction
                  kind="editCategory"
                  id={c.id}
                  name={c.name}
                  initial={{ name: c.name, description: c.description, isActive: String(c.isActive) }}
                />
                <AdminAction
                  key={String(c.isActive)}
                  kind={c.isActive ? "deactivateCategory" : "activateCategory"}
                  id={c.id}
                  name={c.name}
                />
                {/* With live listings the API is certain to refuse. */}
                {c.listingCount === 0 ? <AdminAction kind="deleteCategory" id={c.id} name={c.name} /> : null}
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
