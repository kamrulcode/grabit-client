/**
 * URL state for the admin lists (docs/05 §34–40). Every view is a plain URL,
 * and filtering happens in the API; nothing is filtered in the browser.
 */
export type Params = Record<string, string | string[] | undefined>;

/** Allowed values, or a free-text, record-id or `YYYY-MM-DD` value. */
export type Rule = readonly string[] | "text" | "id" | "date";

export type Filters<K extends string> = Partial<Record<K, string>> & {
  page: number;
};

function first(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

/** Unknown or malformed values are dropped rather than sent to the API. */
export function parseFilters<K extends string>(
  params: Params,
  rules: Record<K, Rule>,
): Filters<K> {
  const page = Number(first(params.page));
  const filters: Record<string, string | number> = {
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };

  for (const [key, rule] of Object.entries<Rule>(rules)) {
    let value = first(params[key]);
    if (rule === "text") value = value.slice(0, 100);
    else if (rule === "id") value = /^[a-f\d]{24}$/i.test(value) ? value : "";
    else if (rule === "date") value = /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "";
    else if (!rule.includes(value)) value = "";
    if (value) filters[key] = value;
  }

  return filters as Filters<K>;
}

/** A change to any filter returns to page 1; only paging keeps the rest. */
export function adminHref(
  basePath: string,
  filters: object,
  changes: Record<string, string | number | undefined> = {},
): string {
  const next: Record<string, unknown> = { ...filters, page: 1, ...changes };
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(next)) {
    if (value === undefined || value === "" || (key === "page" && value === 1)) {
      continue;
    }
    query.set(key, String(value));
  }

  const qs = query.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export const ADMIN_PAGE_SIZE = 10;
