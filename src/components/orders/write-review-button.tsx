"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";
import { toast } from "sonner";

import {
  ReviewFormDialog,
  type ReviewInput,
} from "@/components/reviews/review-form-dialog";
import { Button } from "@/components/ui/button";
import { isApiError, reviewsService } from "@/lib/api";
import { actionErrorMessage } from "@/lib/orders/outcome";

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
  const [done, setDone] = useState(false);
  const [refreshing, startRefresh] = useTransition();

  function finish() {
    setDone(true);
    setOpen(false);
    startRefresh(() => router.refresh());
  }

  async function submit(input: ReviewInput) {
    try {
      await reviewsService.create({ orderId, ...input });
      toast.success("Review submitted. Thank you!");
      finish();
    } catch (error) {
      toast.error("Couldn't submit your review", {
        description: actionErrorMessage(error, "Reviewing"),
      });
      // Reviewed already, in another tab say: show what is there now.
      if (isApiError(error) && error.status === 409) finish();
      throw error;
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

      <ReviewFormDialog
        open={open}
        onOpenChange={setOpen}
        heading="Write a review"
        description={title}
        submitLabel="Submit review"
        onSubmit={submit}
      />
    </>
  );
}
