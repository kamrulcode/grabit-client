import Link from "next/link";
import { Search } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminHref } from "@/lib/admin/filters";
import { cn } from "@/lib/utils";

export interface Tab {
  label: string;
  /** The params this tab sets. */
  set: Record<string, string | undefined>;
  active: boolean;
  count?: number;
}

export type FilterField =
  | { kind: "search"; name: string; label: string }
  | { kind: "date"; name: string; label: string }
  | {
      kind: "select";
      name: string;
      label: string;
      /** Omit when the list always needs a value. */
      any?: string;
      options: Array<{ value: string; label: string }>;
      fallback?: string;
    };

/**
 * Tabs are links and the fields are a GET form, so every view has its own URL
 * and works without JavaScript.
 */
export function FilterBar({
  basePath,
  filters,
  tabs,
  fields,
  keep = [],
}: {
  basePath: string;
  filters: object;
  tabs?: Tab[];
  fields: FilterField[];
  /** Params the form must carry over, such as the tab. */
  keep?: string[];
}) {
  const values = filters as Record<string, string | number | undefined>;
  const active = [...fields.map((f) => f.name), ...keep].some((key) => values[key]);

  return (
    <div className="flex flex-col gap-3">
      {tabs ? (
        <nav aria-label="Views" className="-mx-1 overflow-x-auto">
          <ul className="flex gap-2 px-1 py-1">
            {tabs.map((tab) => (
              <li key={tab.label}>
                <Link
                  href={adminHref(basePath, filters, tab.set)}
                  aria-current={tab.active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-1.5 whitespace-nowrap rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                    tab.active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-line bg-surface text-ink-700 hover:text-ink",
                  )}
                >
                  {tab.label}
                  {tab.count === undefined ? null : (
                    <span className="font-mono text-xs">{tab.count}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      {/* Keyed so the fields follow the URL after "Clear" or Back. */}
      <form
        key={adminHref(basePath, filters)}
        action={basePath}
        role="search"
        className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-end"
      >
        {keep.map((key) =>
          values[key] ? <input key={key} type="hidden" name={key} value={values[key]} /> : null,
        )}

        {fields.map((field) => {
          const id = `filter-${field.name}`;
          const value = String(values[field.name] ?? "");

          if (field.kind === "search") {
            return (
              <div key={field.name} className="relative min-w-56 flex-1">
                <label htmlFor={id} className="sr-only">{field.label}</label>
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-300" aria-hidden="true" />
                <Input id={id} name={field.name} type="search" maxLength={100} defaultValue={value} placeholder={field.label} className="h-10 pl-9" />
              </div>
            );
          }

          if (field.kind === "date") {
            return (
              <label key={field.name} htmlFor={id} className="flex flex-col gap-1 text-xs text-ink-500">
                {field.label}
                <Input id={id} name={field.name} type="date" defaultValue={value} className="h-10" />
              </label>
            );
          }

          return (
            <div key={field.name}>
              <label htmlFor={id} className="sr-only">{field.label}</label>
              <select
                id={id}
                name={field.name}
                defaultValue={value || field.fallback || ""}
                className="h-10 w-full rounded-md border border-input bg-secondary px-3 text-sm text-ink"
              >
                {field.any ? <option value="">{field.any}</option> : null}
                {field.options.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>
          );
        })}

        <Button type="submit" className="h-10">Apply</Button>
        {active ? (
          <Link href={basePath} className={cn(buttonVariants({ variant: "ghost" }), "h-10")}>Clear</Link>
        ) : null}
      </form>
    </div>
  );
}
