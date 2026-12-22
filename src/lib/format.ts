/**
 * Display formatting shared by the API layer and the UI.
 *
 * The API stores money as an integer number of poisha (1 BDT = 100 poisha)
 * to avoid floating-point drift in aggregation — see docs/02 AD-05.
 * The client works in whole Taka and formats with a `৳` prefix.
 */

const takaFormatter = new Intl.NumberFormat("en-BD");

const relativeFormatter = new Intl.RelativeTimeFormat("en", {
  numeric: "auto",
});

export function poishaToTaka(poisha: number): number {
  return Math.round(poisha) / 100;
}

export function takaToPoisha(taka: number): number {
  return Math.round(taka * 100);
}

/** `28500` → `"৳ 28,500"`. Takes whole Taka. */
export function formatTaka(taka: number): string {
  return `৳ ${takaFormatter.format(taka)}`;
}

const UNITS: Array<[Intl.RelativeTimeFormatUnit, number]> = [
  ["year", 365 * 24 * 60 * 60 * 1000],
  ["month", 30 * 24 * 60 * 60 * 1000],
  ["week", 7 * 24 * 60 * 60 * 1000],
  ["day", 24 * 60 * 60 * 1000],
  ["hour", 60 * 60 * 1000],
  ["minute", 60 * 1000],
];

/** ISO timestamp → `"2 days ago"`. */
export function formatRelativeTime(iso: string, now: Date = new Date()): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";

  const diff = then - now.getTime();
  const abs = Math.abs(diff);

  for (const [unit, ms] of UNITS) {
    if (abs >= ms) {
      return relativeFormatter.format(Math.round(diff / ms), unit);
    }
  }

  return "just now";
}
