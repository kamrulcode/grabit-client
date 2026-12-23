/** Presentation only: every figure arrives already aggregated by the API. */
export interface ChartSeries {
  key: string;
  label: string;
  /** A CSS colour, normally a theme token. */
  color: string;
}

export type ChartRow = { label: string } & Record<string, number | string>;

/** "2026-07" → "Jul 26". */
export function monthLabel(month: string): string {
  const date = new Date(`${month}-01T00:00:00Z`);
  return Number.isNaN(date.getTime())
    ? month
    : date.toLocaleDateString("en-GB", {
        month: "short",
        year: "2-digit",
        timeZone: "UTC",
      });
}

export function monthlyRows<T extends { month: string }>(
  rows: T[],
  series: ChartSeries[],
): ChartRow[] {
  return rows.map((row) => ({
    label: monthLabel(row.month),
    ...Object.fromEntries(
      series.map(({ key }) => [key, Number(row[key as keyof T]) || 0]),
    ),
  }));
}

/** A trend needs two points and something in them (docs/13 §9). */
export function hasTrend(rows: ChartRow[], series: ChartSeries[]): boolean {
  return (
    rows.length >= 2 &&
    rows.some((row) => series.some(({ key }) => Number(row[key]) > 0))
  );
}
