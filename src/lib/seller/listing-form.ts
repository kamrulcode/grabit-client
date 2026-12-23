import type { CreateListingInput, SellerListing } from "@/lib/api/services/listings";
import type { ListingFormValues } from "@/lib/validation";

export function formValues(listing?: SellerListing): ListingFormValues {
  return {
    title: listing?.title ?? "",
    description: listing?.description ?? "",
    categoryId: listing?.categoryId ?? "",
    condition: listing?.condition ?? "",
    price: listing ? String(listing.price) : "",
    location: listing?.location ?? "",
  };
}

/** Call only with values that passed `validateListing`. */
export function listingInput(
  values: ListingFormValues,
  images: string[],
): CreateListingInput {
  return {
    title: values.title.trim(),
    description: values.description.trim(),
    categoryId: values.categoryId,
    condition: values.condition as CreateListingInput["condition"],
    price: Number(values.price.trim()),
    location: values.location.trim(),
    images,
  };
}

/**
 * Only what differs. Saving an approved listing sends it back for review, and
 * a listing with orders refuses a changed price or category, so resending
 * untouched fields is not harmless.
 */
export function changedFields(
  listing: SellerListing,
  input: CreateListingInput,
): Partial<CreateListingInput> {
  const changes: Partial<CreateListingInput> = {};

  if (input.title !== listing.title) changes.title = input.title;
  if (input.description !== listing.description) changes.description = input.description;
  if (input.categoryId !== listing.categoryId) changes.categoryId = input.categoryId;
  if (input.condition !== listing.condition) changes.condition = input.condition;
  if (input.price !== listing.price) changes.price = input.price;
  if (input.location !== listing.location) changes.location = input.location;
  if (input.images.join("\n") !== listing.images.join("\n")) changes.images = input.images;

  return changes;
}
