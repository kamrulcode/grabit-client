import Link from "next/link";
import { AlertCircle, RotateCcw } from "lucide-react";

import { AssistantListingSuggestion } from "@/components/ai/assistant-listing";
import { Button } from "@/components/ui/button";
import type { Exchange } from "@/lib/assistant/thread";

function TypingIndicator() {
  return (
    <div
      role="status"
      className="w-fit rounded-lg rounded-bl-sm border border-line bg-surface px-4 py-3"
    >
      <span className="sr-only">Grabit Assistant is typing</span>
      <span className="flex gap-1.5 motion-reduce:hidden" aria-hidden="true">
        {[0, 1, 2].map((dot) => (
          <span
            key={dot}
            className="size-2 animate-pulse rounded-full bg-brand-dark"
            style={{ animationDelay: `${dot * 200}ms` }}
          />
        ))}
      </span>
      <span className="hidden text-sm text-ink-500 motion-reduce:inline" aria-hidden="true">
        Thinking…
      </span>
    </div>
  );
}

/** One question and what came back for it. */
export function AssistantMessage({
  exchange,
  onRetry,
  onNavigate,
}: {
  exchange: Exchange;
  /** Only the latest exchange can be asked again. */
  onRetry?: () => void;
  onNavigate: () => void;
}) {
  const { question, status, answer, failure } = exchange;

  return (
    <li className="flex flex-col gap-2">
      <p className="ml-auto max-w-[85%] rounded-lg rounded-br-sm bg-primary px-3 py-2 text-sm break-words whitespace-pre-wrap text-primary-foreground">
        <span className="sr-only">You: </span>
        {question}
      </p>

      {status === "pending" ? <TypingIndicator /> : null}

      {answer?.reply ? (
        <p className="mr-auto max-w-[92%] rounded-lg rounded-bl-sm border border-line bg-surface px-3 py-2 text-sm break-words whitespace-pre-wrap text-ink">
          <span className="sr-only">Grabit Assistant: </span>
          {answer.reply}
        </p>
      ) : null}

      {answer && answer.listings.length > 0 ? (
        <ul aria-label="Recommended listings" className="flex flex-col gap-2">
          {answer.listings.map((listing) => (
            <li key={listing.id}>
              <AssistantListingSuggestion listing={listing} onNavigate={onNavigate} />
            </li>
          ))}
        </ul>
      ) : null}

      {answer && answer.categories.length > 0 ? (
        <ul aria-label="Related categories" className="flex flex-wrap gap-2">
          {answer.categories.slice(0, 3).map((category) => (
            <li key={category.id}>
              <Link
                href={`/categories/${category.slug}`}
                onClick={onNavigate}
                className="block rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-ink-700 hover:border-primary"
              >
                {category.name}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}

      {status === "error" && failure ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-2 rounded-md bg-danger-tint px-3 py-2"
        >
          <p className="flex items-start gap-2 text-sm text-danger">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {failure.message}
          </p>
          {onRetry && failure.canRetry ? (
            <Button type="button" variant="outline" size="sm" onClick={onRetry}>
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Try again
            </Button>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}
