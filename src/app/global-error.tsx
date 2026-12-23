"use client";

import "./globals.css";

/** Last resort: the root layout itself failed, so this draws its own page. */
export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang="en">
      <body className="grid min-h-dvh place-items-center bg-paper px-4 text-center text-ink">
        <title>Something went wrong · Grabit</title>
        <main>
          <h1 className="text-2xl font-bold">Something went wrong</h1>
          <p className="mt-2 text-sm text-ink-500">Grabit couldn&apos;t load. Please try again.</p>
          <button
            type="button"
            onClick={() => retry()}
            className="mt-6 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
