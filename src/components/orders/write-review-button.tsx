"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Star } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { reviewsService } from "@/lib/api";
import { actionErrorMessage } from "@/lib/orders/outcome";
import { cn } from "@/lib/utils";
import { REVIEW_MAX, validateReviewComment } from "@/lib/validation";

export function WriteReviewButton({
  orderId,
  title,
  className,
}: {
  orderId: string;
  title: string;
  className?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState<{ rating?: string; comment?: string }>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const sending = useRef(false);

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
      await reviewsService.create({ orderId, rating, comment: comment.trim() });
      setDone(true);
      setOpen(false);
      toast.success("Review submitted. Thank you!");
      startRefresh(() => router.refresh());
    } catch (error) {
      toast.error("Couldn't submit your review", {
        description: actionErrorMessage(error, "Reviewing"),
      });
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  return (
    <>
      <Button
        type="button"
        size="sm"
        variant="outline"
        className={className}
        disabled={done || refreshing}
        aria-label={`Write a review for ${title}`}
        onClick={() => setOpen(true)}
      >
        <Star className="size-4" aria-hidden="true" />
        {done ? "Reviewed" : "Write review"}
      </Button>

      <Dialog
        open={open}
        onOpenChange={(next) => (busy ? undefined : setOpen(next))}
        title="Write a review"
        description={title}
      >
        <form onSubmit={submit} noValidate className="mt-5 flex flex-col gap-4">
          <fieldset aria-describedby={errors.rating ? `rating-${orderId}` : undefined}>
            <legend className="text-sm font-medium text-ink">Your rating</legend>
            <div className="mt-2 flex gap-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <label
                  key={value}
                  className="cursor-pointer rounded-sm p-1 has-focus-visible:ring-2 has-focus-visible:ring-brand"
                >
                  <input
                    type="radio"
                    name={`rating-${orderId}`}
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
              <p id={`rating-${orderId}`} role="alert" className="mt-1 text-xs text-danger">
                {errors.rating}
              </p>
            ) : null}
          </fieldset>

          <div>
            <label htmlFor={`comment-${orderId}`} className="text-sm font-medium text-ink">
              Your review
            </label>
            <Textarea
              id={`comment-${orderId}`}
              value={comment}
              maxLength={REVIEW_MAX}
              aria-invalid={Boolean(errors.comment)}
              aria-describedby={errors.comment ? `comment-error-${orderId}` : undefined}
              onChange={(event) => setComment(event.target.value)}
              className="mt-2"
            />
            {errors.comment ? (
              <p id={`comment-error-${orderId}`} role="alert" className="mt-1 text-xs text-danger">
                {errors.comment}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              {busy ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : null}
              Submit review
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
