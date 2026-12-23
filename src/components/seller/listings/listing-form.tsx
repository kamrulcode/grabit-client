"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { FormField } from "@/components/auth/form-field";
import {
  ImageUploader,
  type ListingPhoto,
} from "@/components/seller/listings/image-uploader";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { isApiError, listingsService, toUserMessage, type SellerListing } from "@/lib/api";
import { SELLER_LISTINGS_PATH } from "@/lib/seller/listing-filters";
import { changedFields, formValues, listingInput } from "@/lib/seller/listing-form";
import {
  LISTING_DESCRIPTION_MAX,
  LISTING_TITLE_MAX,
  validateListing,
  type ListingFormErrors,
  type ListingFormValues,
} from "@/lib/validation";
import type { CategorySummary } from "@/types";

const SELECT =
  "h-11 w-full rounded-md border border-input bg-secondary px-3 text-sm text-ink focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-60 aria-invalid:border-destructive";

const CONDITIONS = [
  { value: "new", label: "New" },
  { value: "like-new", label: "Like new" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
];

function Fieldset({ legend, children }: { legend: string; children: React.ReactNode }) {
  return (
    <fieldset className="rounded-md border border-line bg-surface p-4 sm:p-6">
      <legend className="px-1 font-display text-base font-bold text-ink">{legend}</legend>
      <div className="flex flex-col gap-4">{children}</div>
    </fieldset>
  );
}

/** Create and Edit share this form (docs/05 §28–29). */
export function ListingForm({
  categories,
  listing,
}: {
  categories: CategorySummary[];
  /** Present when editing. */
  listing?: SellerListing;
}) {
  const router = useRouter();
  const [values, setValues] = useState(() => formValues(listing));
  const [photos, setPhotos] = useState<ListingPhoto[]>(
    () => listing?.images.map((url) => ({ key: url, name: "Photo", url })) ?? [],
  );
  const [errors, setErrors] = useState<ListingFormErrors>({});
  const [busy, setBusy] = useState(false);
  const sending = useRef(false);
  const uploading = photos.some((photo) => !photo.url);

  // A category that has since been switched off is still this listing's.
  const options =
    listing?.categoryId && !categories.some((c) => c.id === listing.categoryId)
      ? [...categories, { id: listing.categoryId, name: `${listing.categoryName} (inactive)` }]
      : categories;

  function set(field: keyof ListingFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  const control = (field: keyof ListingFormValues) => ({
    id: field,
    value: values[field],
    disabled: busy,
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `${field}-error` : undefined,
    onChange: (event: { target: { value: string } }) => set(field, event.target.value),
  });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current || uploading) return;

    const found = validateListing(values, photos.length);
    setErrors(found);
    const invalid = Object.keys(found)[0];
    if (invalid) {
      document.getElementById(invalid)?.focus();
      return;
    }

    const input = listingInput(values, photos.map((photo) => photo.url!));
    const changes = listing ? changedFields(listing, input) : null;
    if (changes && Object.keys(changes).length === 0) {
      toast.info("Nothing has changed");
      return;
    }

    sending.current = true;
    setBusy(true);

    try {
      const saved = listing
        ? await listingsService.update(listing.id, changes!)
        : await listingsService.create(input);
      const pending = saved.status === "pending";

      toast.success(
        !listing
          ? "Listing submitted for approval"
          : pending
            ? "Listing updated and submitted for approval"
            : "Listing updated",
      );
      // Stays busy: the form is about to be left.
      router.push(pending ? `${SELLER_LISTINGS_PATH}?status=pending` : SELLER_LISTINGS_PATH);
      router.refresh();
    } catch (error) {
      sending.current = false;
      setBusy(false);
      if (isApiError(error)) setErrors(error.fieldErrors);
      toast.error(listing ? "Couldn't save your changes" : "Couldn't create the listing", {
        description: toUserMessage(error),
      });
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex max-w-3xl flex-col gap-5">
      <Fieldset legend="Product">
        <FormField id="title" label="Title" error={errors.title}>
          <Input {...control("title")} maxLength={LISTING_TITLE_MAX} />
        </FormField>
        <FormField
          id="description"
          label="Description"
          error={errors.description}
          hint={`${values.description.trim().length}/${LISTING_DESCRIPTION_MAX}`}
        >
          <Textarea {...control("description")} maxLength={LISTING_DESCRIPTION_MAX} />
        </FormField>
      </Fieldset>

      <Fieldset legend="Classification">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="categoryId" label="Category" error={errors.categoryId}>
            <select {...control("categoryId")} className={SELECT}>
              <option value="">Choose a category</option>
              {options.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </FormField>
          <FormField id="condition" label="Condition" error={errors.condition}>
            <select {...control("condition")} className={SELECT}>
              <option value="">Choose the condition</option>
              {CONDITIONS.map((condition) => (
                <option key={condition.value} value={condition.value}>
                  {condition.label}
                </option>
              ))}
            </select>
          </FormField>
        </div>
      </Fieldset>

      <Fieldset legend="Price and location">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="price" label="Price (৳)" error={errors.price}>
            <Input {...control("price")} inputMode="numeric" className="font-mono" />
          </FormField>
          <FormField id="location" label="Location" error={errors.location}>
            <Input {...control("location")} maxLength={100} placeholder="e.g. Dhanmondi, Dhaka" />
          </FormField>
        </div>
      </Fieldset>

      <Fieldset legend="Photos">
        <ImageUploader
          photos={photos}
          onChange={(next) => {
            setPhotos(next);
            setErrors((current) => ({ ...current, images: undefined }));
          }}
          error={errors.images}
          disabled={busy}
        />
      </Fieldset>

      <div className="sticky bottom-0 flex flex-col-reverse gap-2 border-t border-line bg-paper py-3 sm:flex-row sm:justify-end">
        <Link href={SELLER_LISTINGS_PATH} className={buttonVariants({ variant: "outline" })}>
          Cancel
        </Link>
        <Button type="submit" disabled={busy || uploading || options.length === 0}>
          {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
          {uploading
            ? "Uploading photos…"
            : listing
              ? "Save changes"
              : "Submit for approval"}
        </Button>
      </div>
    </form>
  );
}
