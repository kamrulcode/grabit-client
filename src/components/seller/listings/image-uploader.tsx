"use client";

import { useState, type Dispatch, type SetStateAction } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";

import { OrderThumbnail } from "@/components/orders/order-thumbnail";
import { Button } from "@/components/ui/button";
import { toUserMessage, uploadsService } from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  IMAGE_TYPES,
  LISTING_IMAGE_MAX,
  validateListingImage,
} from "@/lib/validation";

export interface ListingPhoto {
  key: string;
  name: string;
  /** `null` while uploading. */
  url: string | null;
  /** Set only for photos uploaded from this form. */
  publicId?: string;
}

/** Photos upload as they are chosen; the first one is the cover. */
export function ImageUploader({
  photos,
  onChange,
  error,
  disabled,
}: {
  photos: ListingPhoto[];
  onChange: Dispatch<SetStateAction<ListingPhoto[]>>;
  error?: string;
  disabled: boolean;
}) {
  const [dragging, setDragging] = useState(false);
  const full = photos.length >= LISTING_IMAGE_MAX;

  async function upload(file: File, key: string) {
    try {
      const asset = await uploadsService.listingImage(file);
      onChange((current) =>
        current.map((photo) => (photo.key === key ? { ...photo, ...asset } : photo)),
      );
    } catch (cause) {
      onChange((current) => current.filter((photo) => photo.key !== key));
      toast.error(`Couldn't upload ${file.name}`, {
        description: toUserMessage(cause),
      });
    }
  }

  function add(files: File[]) {
    if (disabled || files.length === 0) return;

    const valid = files.filter((file) => {
      const problem = validateListingImage(file);
      if (problem) toast.error(file.name, { description: problem });
      return !problem;
    });
    const room = LISTING_IMAGE_MAX - photos.length;
    if (valid.length > room) {
      toast.error(`A listing takes at most ${LISTING_IMAGE_MAX} photos`);
    }

    for (const file of valid.slice(0, room)) {
      const key = crypto.randomUUID();
      onChange((current) => [...current, { key, name: file.name, url: null }]);
      void upload(file, key);
    }
  }

  function remove(photo: ListingPhoto) {
    onChange((current) => current.filter((item) => item.key !== photo.key));
    // Never saved, so nothing refers to it. A failure only leaves a stray file.
    if (photo.publicId) void uploadsService.remove(photo.publicId).catch(() => {});
  }

  function move(index: number, by: -1 | 1) {
    onChange((current) => {
      const next = [...current];
      [next[index], next[index + by]] = [next[index + by], next[index]];
      return next;
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <label
        htmlFor="images"
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          add(Array.from(event.dataTransfer.files));
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center gap-2 rounded-md border border-dashed border-line px-4 py-6 text-center text-sm text-ink-500 has-focus-visible:ring-2 has-focus-visible:ring-brand",
          dragging && "border-primary bg-primary-tint",
          (disabled || full) && "pointer-events-none opacity-60",
        )}
      >
        <ImagePlus className="size-6" aria-hidden="true" />
        <span>
          <span className="font-semibold text-ink">Add photos</span> or drop them here
        </span>
        <span className="text-xs">
          JPG, PNG or WebP, up to 5 MB each. {photos.length}/{LISTING_IMAGE_MAX}
        </span>
        <input
          id="images"
          type="file"
          multiple
          accept={IMAGE_TYPES.join(",")}
          disabled={disabled || full}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "images-error" : undefined}
          className="sr-only"
          onChange={(event) => {
            add(Array.from(event.target.files ?? []));
            event.target.value = "";
          }}
        />
      </label>

      {error ? (
        <p id="images-error" role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}

      {photos.length > 0 ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {photos.map((photo, index) => (
            <li key={photo.key} className="rounded-md border border-line p-2">
              <div className="relative">
                {photo.url ? (
                  <OrderThumbnail image={photo.url} className="aspect-square size-auto w-full" />
                ) : (
                  <span
                    role="status"
                    aria-label={`Uploading ${photo.name}`}
                    className="grid aspect-square w-full place-items-center rounded-md bg-paper-200"
                  >
                    <Loader2 className="size-5 animate-spin text-ink-500" aria-hidden="true" />
                  </span>
                )}
                {index === 0 ? (
                  <span className="absolute left-1 top-1 rounded-sm bg-primary px-1.5 py-0.5 text-overline uppercase text-primary-foreground">
                    Cover
                  </span>
                ) : null}
              </div>
              <div className="mt-2 flex justify-between gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  disabled={disabled || index === 0}
                  aria-label={`Move photo ${index + 1} earlier`}
                  onClick={() => move(index, -1)}
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  disabled={disabled || index === photos.length - 1}
                  aria-label={`Move photo ${index + 1} later`}
                  onClick={() => move(index, 1)}
                >
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  // An upload in flight would only be orphaned.
                  disabled={disabled || !photo.url}
                  aria-label={`Remove photo ${index + 1}`}
                  onClick={() => remove(photo)}
                >
                  <X className="size-4" aria-hidden="true" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
