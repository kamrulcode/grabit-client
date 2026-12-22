import { Pagination } from "@/components/shared/pagination";
import {
  listingsHref,
  type ListingFilters as Filters,
} from "@/lib/listing-filters";

/**
 * Listing pages (docs/05 §5). The `#results` fragment scrolls to the top of
 * the grid rather than the page, as the spec asks.
 */
export function ListingPagination({
  filters,
  total,
  totalPages,
}: {
  filters: Filters;
  total: number;
  totalPages: number;
}) {
  return (
    <Pagination
      label="Listing pages"
      className="mt-10 pt-8"
      page={filters.page}
      limit={filters.limit}
      total={total}
      totalPages={totalPages}
      hrefFor={(page) => `${listingsHref(filters, { page })}#results`}
    />
  );
}
