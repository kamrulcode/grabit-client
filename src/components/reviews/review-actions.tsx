"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

import {
  ReviewFormDialog,
  type ReviewInput,
} from "@/components/reviews/review-form-dialog";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { reviewsService } from "@/lib/api";
import { actionErrorMessage } from "@/lib/orders/outcome";

/** Edit and delete for one of your own reviews. */
export function ReviewActions({
  reviewId,
  title,
  rating,
  comment,
  editable,
}: {
  reviewId: string;
  title: string;
  rating: number;
  comment: string;
  /** False once the 24-hour edit window has passed. */
  editable: boolean;
}) {
  const router = useRouter();
  const [dialog, setDialog] = useState<"edit" | "delete" | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [refreshing, startRefresh] = useTransition();

  function refresh() {
    setDialog(null);
    startRefresh(() => router.refresh());
  }

  async function save(input: ReviewInput) {
    try {
      await reviewsService.update(reviewId, input);
      toast.success("Review updated");
      refresh();
    } catch (error) {
      toast.error("Couldn't update your review", {
        description: actionErrorMessage(error, "Editing reviews"),
      });
      throw error;
    }
  }

  async function remove() {
    setDeleting(true);
    try {
      await reviewsService.remove(reviewId);
      toast.success("Review deleted");
      refresh();
    } catch (error) {
      toast.error("Couldn't delete your review", {
        description: actionErrorMessage(error, "Deleting reviews"),
      });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {editable ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={refreshing}
          aria-label={`Edit your review of ${title}`}
          onClick={() => setDialog("edit")}
        >
          <Pencil className="size-4" aria-hidden="true" />
          Edit
        </Button>
      ) : null}
      <Button
        type="button"
        size="sm"
        variant="destructive"
        disabled={refreshing}
        aria-label={`Delete your review of ${title}`}
        onClick={() => setDialog("delete")}
      >
        <Trash2 className="size-4" aria-hidden="true" />
        Delete
      </Button>

      <ReviewFormDialog
        open={dialog === "edit"}
        onOpenChange={(open) => setDialog(open ? "edit" : null)}
        heading="Edit your review"
        description={title}
        submitLabel="Save changes"
        initial={{ rating, comment }}
        onSubmit={save}
      />

      <Dialog
        open={dialog === "delete"}
        onOpenChange={(open) => (deleting ? undefined : setDialog(open ? "delete" : null))}
        title="Delete this review?"
        description={`Your review of ${title} will be removed for everyone. You can write a new one for this order afterwards.`}
      >
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={deleting}
            onClick={() => setDialog(null)}
          >
            Keep it
          </Button>
          <Button type="button" variant="destructive" disabled={deleting} onClick={() => void remove()}>
            {deleting ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : null}
            Delete review
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
