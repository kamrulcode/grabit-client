"use client";

import { useTheme } from "next-themes";

import { cn } from "@/lib/utils";

const RAYS = [0, 45, 90, 135, 180, 225, 270, 315];

interface ThemeToggleProps {
  className?: string;
}

/**
 * Sun ↔ moon morph.
 *
 * The visual state is driven entirely by CSS `dark:` variants rather than React
 * state, so the server and client render identical markup — no `mounted` guard
 * and no hydration mismatch. The click handler is the only thing that reads or
 * writes the theme.
 */
export function ThemeToggle({ className }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className={cn(
        "group relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-full",
        "border border-line bg-paper-200/70 text-ink",
        "transition-[background-color,border-color,transform] duration-300",
        "hover:border-primary active:scale-95",
        className,
      )}
    >
      {/* Halo: warm at dawn, cool at night. Swells on hover. */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 scale-50 rounded-full opacity-0 blur-md",
          "bg-[radial-gradient(circle,var(--brand),transparent_70%)]",
          "transition-[opacity,transform] duration-500",
          "group-hover:scale-100 group-hover:opacity-40",
          "dark:bg-[radial-gradient(circle,var(--ink-500),transparent_70%)]",
        )}
      />

      <svg
        viewBox="0 0 24 24"
        className="relative size-5 overflow-visible"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        {/* Sun — present in light, spins away and shrinks in dark */}
        <g className="theme-toggle-face origin-center rotate-0 scale-100 opacity-100 dark:rotate-90 dark:scale-0 dark:opacity-0">
          <circle cx="12" cy="12" r="4.25" className="fill-brand stroke-on-brand" />
          {RAYS.map((angle, index) => (
            <line
              key={angle}
              x1="12"
              y1="2.6"
              x2="12"
              y2="5"
              className="origin-center text-clay-700 transition-[transform,opacity] duration-300 dark:scale-0 dark:opacity-0"
              style={{
                transform: `rotate(${angle}deg)`,
                transitionDelay: `${index * 22}ms`,
              }}
            />
          ))}
        </g>

        {/* Moon — swings in from the left as the sun leaves */}
        <g className="theme-toggle-face origin-center -rotate-90 scale-0 opacity-0 dark:rotate-0 dark:scale-100 dark:opacity-100">
          <path
            d="M20.5 13.3A8.4 8.4 0 1 1 10.7 3.5a6.6 6.6 0 0 0 9.8 9.8Z"
            className="fill-brand/90 stroke-on-brand"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Two craters, so the moon is not just a flat crescent */}
          <circle cx="15" cy="16.4" r="1" className="fill-on-brand/25 stroke-none" />
          <circle cx="11.4" cy="13.6" r="0.6" className="fill-on-brand/20 stroke-none" />
        </g>
      </svg>

      {/* Hydration-safe label: CSS decides which one is exposed. */}
      <span className="sr-only dark:hidden">Switch to dark theme</span>
      <span className="sr-only hidden dark:inline">Switch to light theme</span>
    </button>
  );
}
