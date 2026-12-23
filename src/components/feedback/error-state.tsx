"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, Loader2, RotateCw } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ErrorStateProps {
  title?: string;
  description: string;
  /** Show a link home as well as the retry button (docs/04 §6.7). */
  showHomeLink?: boolean;
  className?: string;
  /** For data fetched in the browser; otherwise the page is refreshed. */
  onRetry?: () => void;
}

/**
 * Inline failure panel for one section of a page (docs/04 §6.7).
 *
 * "Try again" re-runs the Server Component that failed via `router.refresh()`,
 * which is the RSC equivalent of refetching a query — the rest of the page is
 * left alone, so one failed section never blanks the whole page.
 */
export function ErrorState({
  title = "We couldn't load this",
  description,
  showHomeLink = false,
  className,
  onRetry,
}: ErrorStateProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center rounded-md border border-danger/30 bg-danger-tint px-6 py-12 text-center",
        className,
      )}
    >
      <AlertTriangle className="size-10 text-danger" strokeWidth={1.5} aria-hidden="true" />
      <h3 className="mt-4 font-display text-lg font-bold text-ink">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-ink-700">{description}</p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={onRetry ?? (() => startTransition(() => router.refresh()))}
        >
          {isPending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <RotateCw className="size-4" aria-hidden="true" />
          )}
          Try again
        </Button>

        {showHomeLink ? (
          <Link href="/" className={buttonVariants({ variant: "ghost" })}>
            Go to homepage
          </Link>
        ) : null}
      </div>
    </div>
  );
}
