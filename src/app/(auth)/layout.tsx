import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, BadgeCheck, ClipboardCheck, Lock } from "lucide-react";

import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { getSessionUser } from "@/lib/auth-guard";

const assurances = [
  {
    title: "Verified sellers",
    description: "Every seller account is reviewed by an admin before it can list.",
    Icon: BadgeCheck,
  },
  {
    title: "Moderated listings",
    description: "Listings reach the marketplace only after approval.",
    Icon: ClipboardCheck,
  },
  {
    title: "Secure checkout",
    description: "Payments are verified server-side before an order is confirmed.",
    Icon: Lock,
  },
];

/** Auth shell — brand panel on the left, form on the right. docs/04 §7, shell B. */
export default async function AuthLayout({ children }: { children: ReactNode }) {
  // Guest-only: an authenticated visitor has no business on sign-in or
  // sign-up (docs/05 §3). Resolved on the server before any HTML streams.
  //
  // Banned accounts are the exception. The dashboard guard sends them here to
  // be signed out, so bouncing them back to /dashboard would put the two
  // guards in an infinite redirect loop. They are allowed to land, and the
  // login form clears the session client-side — the one place cookies can
  // actually be removed.
  const user = await getSessionUser();
  if (user && !user.isBanned) {
    redirect("/dashboard");
  }

  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      {/* Brand panel — desktop only */}
      <aside className="relative hidden overflow-hidden bg-band px-12 py-14 lg:flex lg:flex-col xl:px-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-grain opacity-[0.05]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 size-80 rounded-full bg-brand/10"
        />

        <div className="relative">
          <Logo tone="inverted" />
        </div>

        <div className="relative mt-auto max-w-md">
          <p className="text-overline uppercase text-brand">Grabit marketplace</p>
          <p className="mt-4 font-display text-display-md text-balance text-band-foreground">
            Someone out there wants what you stopped using.
          </p>
          <p className="mt-4 text-body-lg text-pretty text-band-foreground/70">
            Join a community marketplace where sellers are verified, listings are
            checked, and buyers know exactly who they are dealing with.
          </p>
        </div>

        <ul className="relative mt-12 flex flex-col gap-5 border-t border-band-foreground/15 pt-8">
          {assurances.map(({ title, description, Icon }) => (
            <li key={title} className="flex items-start gap-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-full border border-band-foreground/20 text-brand">
                <Icon className="size-4.5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-band-foreground">{title}</p>
                <p className="mt-0.5 text-sm text-band-foreground/60">{description}</p>
              </div>
            </li>
          ))}
        </ul>
      </aside>

      {/* Form panel */}
      <div className="flex flex-col bg-paper">
        <header className="flex items-center justify-between gap-4 px-4 py-5 sm:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-md text-sm font-medium text-ink-500 transition-colors hover:text-ink"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Grabit
          </Link>

          <div className="flex items-center gap-3">
            <span className="lg:hidden">
              <Logo markOnly />
            </span>
            <ThemeToggle />
          </div>
        </header>

        <main id="main" className="flex flex-1 items-center justify-center px-4 py-8 sm:px-8 sm:py-12">
          <div className="w-full max-w-md">{children}</div>
        </main>

        <footer className="px-4 pb-8 text-center text-xs text-ink-500 sm:px-8">
          By continuing you agree to Grabit&apos;s{" "}
          <Link href="/terms" className="underline underline-offset-4 hover:text-ink">
            terms
          </Link>{" "}
          and{" "}
          <Link href="/terms" className="underline underline-offset-4 hover:text-ink">
            privacy policy
          </Link>
          .
        </footer>
      </div>
    </div>
  );
}
