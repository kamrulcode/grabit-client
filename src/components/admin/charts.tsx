"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { ChartRow, ChartSeries } from "@/lib/admin/charts";
import { formatTaka } from "@/lib/format";

export type ValueFormat = "count" | "taka";

const exact = (value: unknown, format: ValueFormat) =>
  format === "taka" ? formatTaka(Number(value)) : Number(value).toLocaleString("en-US");

const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const tick = (value: number, format: ValueFormat) =>
  `${format === "taka" ? "৳ " : ""}${compact.format(value)}`;

const AXIS = {
  tick: { fill: "var(--ink-500)", fontSize: 12 },
  tickLine: false,
  axisLine: false,
} as const;

const TOOLTIP = {
  contentStyle: {
    background: "var(--surface)",
    border: "1px solid var(--line)",
    borderRadius: 6,
    fontSize: 12,
  },
  labelStyle: { color: "var(--ink)", fontWeight: 600 },
  // Text stays in ink; the series colour is only ever on the marks.
  itemStyle: { color: "var(--ink)" },
} as const;

/** Fixed heights per breakpoint (docs/04 §7.2), so nothing jumps on load. */
function Frame({ children }: { children: React.ReactElement }) {
  return (
    <div className="h-60 w-full sm:h-70 lg:h-80">
      <ResponsiveContainer
        width="100%"
        height="100%"
        initialDimension={{ width: 320, height: 240 }}
      >
        {children}
      </ResponsiveContainer>
    </div>
  );
}

export function TrendLines({ data, series }: { data: ChartRow[]; series: ChartSeries[] }) {
  return (
    <Frame>
      <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--line)" />
        <XAxis dataKey="label" {...AXIS} interval="preserveStartEnd" minTickGap={12} />
        <YAxis {...AXIS} width={40} allowDecimals={false} />
        <Tooltip {...TOOLTIP} cursor={{ stroke: "var(--ink-300)" }} />
        {series.map((item) => (
          <Line
            key={item.key}
            dataKey={item.key}
            name={item.label}
            stroke={item.color}
            strokeWidth={2}
            dot={{ r: 4, fill: item.color, stroke: "var(--surface)", strokeWidth: 2 }}
            activeDot={{ r: 6, stroke: "var(--surface)", strokeWidth: 2 }}
            isAnimationActive={false}
          />
        ))}
      </LineChart>
    </Frame>
  );
}

/** Bars: columns over time, or rows ranked by name. */
export function Bars({
  data,
  series,
  format = "count",
  horizontal = false,
}: {
  data: ChartRow[];
  series: ChartSeries[];
  format?: ValueFormat;
  horizontal?: boolean;
}) {
  const value = {
    ...AXIS,
    type: "number" as const,
    allowDecimals: false,
    tickFormatter: (n: number) => tick(n, format),
  };
  const category = { ...AXIS, type: "category" as const, dataKey: "label" };

  return (
    <Frame>
      <BarChart
        data={data}
        layout={horizontal ? "vertical" : "horizontal"}
        barGap={2}
        margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
      >
        <CartesianGrid stroke="var(--line)" vertical={horizontal} horizontal={!horizontal} />
        {horizontal ? (
          <>
            <XAxis {...value} />
            <YAxis {...category} width={104} interval={0} />
          </>
        ) : (
          <>
            <XAxis {...category} interval="preserveStartEnd" minTickGap={12} />
            <YAxis {...value} width={56} />
          </>
        )}
        <Tooltip
          {...TOOLTIP}
          cursor={{ fill: "var(--paper-200)" }}
          formatter={(n) => exact(n, format)}
        />
        {series.map((item) => (
          <Bar
            key={item.key}
            dataKey={item.key}
            name={item.label}
            fill={item.color}
            maxBarSize={28}
            radius={horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0]}
            isAnimationActive={false}
          />
        ))}
      </BarChart>
    </Frame>
  );
}

/** `slices` carry their own status colour; the legend beside it names them. */
export function Donut({
  slices,
}: {
  slices: Array<{ label: string; value: number; color: string }>;
}) {
  return (
    <div className="h-48 w-full sm:h-56">
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 220, height: 220 }}>
        <PieChart>
          <Pie
            data={slices}
            dataKey="value"
            nameKey="label"
            innerRadius="62%"
            outerRadius="92%"
            stroke="var(--surface)"
            strokeWidth={2}
            isAnimationActive={false}
          >
            {slices.map((slice) => (
              <Cell key={slice.label} fill={slice.color} />
            ))}
          </Pie>
          <Tooltip {...TOOLTIP} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
