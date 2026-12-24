import { cn } from "@/lib/utils";

/** Class sets shared by the home page sections. */
export const homeContainer = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";

const pill =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold whitespace-nowrap transition-[translate,background-color,border-color,color,box-shadow] duration-200 hover:-translate-y-px active:translate-y-0";

export const orangeButton = cn(pill, "bg-brand text-on-brand hover:bg-brand-dark");

/** Solid navy on light, outlined on dark. */
export const navyButton = cn(
  pill,
  "border border-transparent bg-ink text-paper hover:bg-ink-700 dark:border-ink-500/40 dark:bg-transparent dark:text-ink dark:hover:bg-paper-200",
);

export const softButton = cn(
  pill,
  "bg-surface text-ink shadow-sm hover:bg-paper-200 dark:bg-paper-200 dark:hover:bg-line",
);
