import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Inbox } from "lucide-react";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { isApiError } from "@/lib/api";
import { apiSessionOptions } from "@/lib/dashboard/api-session";
import { isMissingRoute } from "@/lib/orders/outcome";
import { isSafePathSegment } from "@/lib/path";

export function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="min-w-0 rounded-md border border-line bg-surface p-4 sm:p-5">
      <h2 className="mb-3 font-display text-base font-bold text-ink">{title}</h2>
      {children}
    </section>
  );
}

/** Rows with no value are left out rather than shown blank. */
export function Facts({ rows }: { rows: Array<[string, ReactNode]> }) {
  return (
    <dl className="divide-y divide-line text-sm">
      {rows
        .filter(([, value]) => value !== null && value !== undefined && value !== "")
        .map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 py-2">
            <dt className="text-ink-500">{label}</dt>
            <dd className="min-w-0 break-words text-right text-ink">{value}</dd>
          </div>
        ))}
    </dl>
  );
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-flex w-fit items-center gap-2 text-sm font-medium text-ink-700 hover:text-ink">
      <ArrowLeft className="size-4" aria-hidden="true" />
      {children}
    </Link>
  );
}

/** One record read, with 404 and failure handled the same on every page. */
export async function loadRecord<T>(
  id: string,
  read: (options: Awaited<ReturnType<typeof apiSessionOptions>>) => Promise<T>,
): Promise<{ record: T; problem?: never } | { record?: never; problem: ReactNode }> {
  // The id goes into an API path, so it must not be able to change the path.
  if (!isSafePathSegment(id)) notFound();

  try {
    return { record: await read(await apiSessionOptions()) };
  } catch (error) {
    if (isMissingRoute(error)) {
      return {
        problem: (
          <EmptyState icon={Inbox} title="Not available yet" description="The Grabit server doesn't provide this record yet." />
        ),
      };
    }
    if (isApiError(error) && (error.status === 404 || error.status === 400)) notFound();
    console.error("[grabit] admin request failed:", error);
    return { problem: <ErrorState description="We couldn't load this record. Please try again." /> };
  }
}
