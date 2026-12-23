import type { ReactNode } from "react";

import { ErrorState } from "@/components/feedback/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import type { ChartSeries } from "@/lib/admin/charts";
import { cn } from "@/lib/utils";

/**
 * One chart and every state it can be in (docs/06): no chart is ever drawn as
 * empty axes, and each card fails on its own.
 */
export function ChartCard({
  title,
  description,
  problem,
  empty = false,
  legend,
  table,
  className,
  children,
}: {
  title: string;
  description: string;
  problem?: "unavailable" | "error" | null;
  empty?: boolean;
  /** Needed from two series up. */
  legend?: ChartSeries[];
  /** The same figures as text, for anyone who can't read the chart. */
  table?: { columns: string[]; rows: Array<Array<string | number>> };
  className?: string;
  children?: ReactNode;
}) {
  const message = problem === "unavailable"
    ? "The Grabit server doesn't provide these figures yet."
    : empty
      ? "Not enough data yet"
      : null;

  return (
    <section
      aria-label={title}
      className={cn("min-w-0 rounded-md border border-line bg-surface p-4 sm:p-5", className)}
    >
      <h2 className="font-display text-base font-bold text-ink">{title}</h2>
      <p className="mt-0.5 text-xs text-ink-500">{description}</p>

      {problem === "error" ? (
        <ErrorState
          description="We couldn't load these figures."
          className="mt-4 h-60 justify-center py-4 sm:h-70 lg:h-80"
        />
      ) : message ? (
        <p className="mt-4 grid h-60 place-items-center rounded-md border border-dashed border-line px-4 text-center text-sm text-ink-500 sm:h-70 lg:h-80">
          {message}
        </p>
      ) : (
        <>
          {legend ? (
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-700">
              {legend.map((item) => (
                <li key={item.key} className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="size-2.5 rounded-sm" style={{ background: item.color }} />
                  {item.label}
                </li>
              ))}
            </ul>
          ) : null}
          <div className="mt-4">{children}</div>
          {table ? (
            <details className="mt-3 text-xs text-ink-700">
              <summary className="cursor-pointer text-primary">View as table</summary>
              <div className="mt-2 overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="text-ink-500">
                    <tr>
                      {table.columns.map((column) => (
                        <th key={column} scope="col" className="py-1 pr-3 font-semibold">{column}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {table.rows.map((row) => (
                      <tr key={row[0]}>
                        {row.map((cell, index) => (
                          <td key={table.columns[index]} className="py-1 pr-3 font-mono">{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          ) : null}
        </>
      )}
    </section>
  );
}

export function ChartSkeleton({ title }: { title: string }) {
  return (
    <div role="status" aria-label={`Loading ${title.toLowerCase()}`} className="rounded-md border border-line bg-surface p-4 sm:p-5">
      <Skeleton className="h-5 w-40" />
      <Skeleton className="mt-4 h-60 sm:h-70 lg:h-80" />
    </div>
  );
}
