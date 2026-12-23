import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  /** Takes the full card width below `xl`, without its label. */
  wide?: boolean;
}

/**
 * A table from `xl`; below that the same rows are cards (docs/05 §34), so each
 * action exists once in the page.
 */
export function DataTable<T>({
  label,
  columns,
  rows,
  rowKey,
}: {
  label: string;
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
}) {
  return (
    <div className="xl:overflow-x-auto xl:rounded-md xl:border xl:border-line xl:bg-surface">
      <table aria-label={label} className="block w-full text-left text-sm xl:table">
        <thead className="hidden border-b border-line text-xs text-ink-500 xl:table-header-group">
          <tr>
            {columns.map((column) => (
              <th key={column.header} scope="col" className="px-3 py-2.5 font-semibold">
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="grid gap-3 md:grid-cols-2 xl:table-row-group xl:divide-y xl:divide-line">
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              className="flex min-w-0 flex-col gap-2 rounded-md border border-line bg-surface p-4 xl:table-row xl:p-0"
            >
              {columns.map((column) => (
                <td
                  key={column.header}
                  className={cn(
                    "flex min-w-0 justify-between gap-3 xl:table-cell xl:px-3 xl:py-3 xl:align-middle",
                    column.wide && "flex-col gap-1",
                  )}
                >
                  {column.wide ? null : (
                    <span aria-hidden="true" className="text-ink-500 xl:hidden">{column.header}</span>
                  )}
                  <div className={cn("min-w-0 break-words text-ink", !column.wide && "text-right xl:text-left")}>
                    {column.cell(row)}
                  </div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
