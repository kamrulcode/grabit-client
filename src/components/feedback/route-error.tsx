"use client";

import { useEffect } from "react";

import { ErrorState } from "@/components/feedback/error-state";

/** What a route shows when rendering it threw (an `error.tsx` boundary). */
export function RouteError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-12">
      <ErrorState
        title="Something went wrong"
        description="This page couldn't be shown. Please try again."
        onRetry={retry}
        showHomeLink
      />
    </div>
  );
}
