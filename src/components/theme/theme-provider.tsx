"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ComponentProps } from "react";

/**
 * Wraps next-themes. `attribute="class"` toggles `.dark` on <html>, which is
 * what the `dark` variant and the `.dark` token block in globals.css key off.
 *
 * `disableTransitionOnChange` is deliberately NOT set — the colour transition
 * declared in globals.css is what makes the switch glide. Flash prevention
 * comes from the blocking inline script next-themes injects before paint,
 * not from killing transitions.
 */
export function ThemeProvider({
  children,
  ...props
}: ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      storageKey="grabit-theme"
      {...props}
    >
      {children}
    </NextThemesProvider>
  );
}
