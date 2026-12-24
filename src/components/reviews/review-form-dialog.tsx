"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { Loader2, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { REVIEW_MAX, validateReviewComment } from "@/lib/validation";

export interface ReviewInput {
  rating: number;
  comment: string;
}

/**
 * The star rating and comment form, for writing a review and for editing one.
 * `onSubmit` reports its own outcome; the dialog stays open if it throws.
 */
export function ReviewFormDialog({
  open,
  onOpenChange,
  heading,
  description,
  submitLabel,
  initial,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  heading: string;
  description: string;
  submitLabel: string;
  /** The review being edited; each opening starts from it. */
  initial?: ReviewInput;
  onSubmit: (input: ReviewInput) => Promise<void>;
}) {
  const id = useId();
  const [rating, setRating] = useState(initial?.rating ?? 0);
  const [comment, setComment] = useState(initial?.comment ?? "");
  const [errors, setErrors] = useState<{ rating?: string; comment?: string }>({});
  const [busy, setBusy] = useState(false);
  const [wasOpen, setWasOpen] = useState(open);
  const sending = useRef(false);

  // An edit cancelled half way must not reappear; a new review keeps its draft.
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open && initial) {
      setRating(initial.rating);
      setComment(initial.comment);
      setErrors({});
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (sending.current) return;

    const next = {
      rating: rating ? undefined : "Choose a star rating",
      comment: validateReviewComment(comment),
    };
    setErrors(next);
    if (next.rating || next.comment) return;

    sending.current = true;
    setBusy(true);

    try {
      await onSubmit({ rating, comment: comment.trim() });
    } catch {
      // Already reported by the caller; the form keeps what was typed.
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => (busy ? undefined : onOpenChange(next))}
      title={heading}
      description={description}
    >
      <form onSubmit={submit} noValidate className="mt-5 flex flex-col gap-4">
        <fieldset aria-describedby={errors.rating ? `${id}-rating` : undefined}>
          <legend className="text-sm font-medium text-ink">Your rating</legend>
          <div className="mt-2 flex gap-1">
            {[1, 2, 3, 4, 5].map((value) => (
              <label
                key={value}
                className="cursor-pointer rounded-sm p-1 has-focus-visible:ring-2 has-focus-visible:ring-brand"
              >
                <input
                  type="radio"
                  name={`${id}-stars`}
                  value={value}
                  checked={rating === value}
                  onChange={() => setRating(value)}
                  className="sr-only"
                />
                <span className="sr-only">{value} out of 5</span>
                <Star
                  aria-hidden="true"
                  className={cn(
                    "size-7",
                    value <= rating
                      ? "fill-brand-dark text-brand-dark"
                      : "text-ink-300",
                  )}
                />
              </label>
            ))}
          </div>
          {errors.rating ? (
            <p id={`${id}-rating`} role="alert" className="mt-1 text-xs text-danger">
              {errors.rating}
            </p>
          ) : null}
        </fieldset>

        <div>
          <label htmlFor={`${id}-comment`} className="text-sm font-medium text-ink">
            Your review
          </label>
          <Textarea
            id={`${id}-comment`}
            value={comment}
            maxLength={REVIEW_MAX}
            aria-invalid={Boolean(errors.comment)}
            aria-describedby={errors.comment ? `${id}-comment-error` : undefined}
            onChange={(event) => setComment(event.target.value)}
            className="mt-2"
          />
          {errors.comment ? (
            <p id={`${id}-comment-error`} role="alert" className="mt-1 text-xs text-danger">
              {errors.comment}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={busy}>
            {busy ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : null}
            {submitLabel}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
