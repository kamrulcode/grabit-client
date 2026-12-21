import Link from "next/link";

import { Logo } from "@/components/shared/logo";
import {
  FacebookMark,
  InstagramMark,
  LinkedInMark,
  XMark,
} from "@/components/shared/social-icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { footerNav, siteConfig } from "@/config/site";

/** Placeholder social links — no accounts are connected yet. */
const socials = [
  { label: "Grabit on X", href: "#", Icon: XMark },
  { label: "Grabit on Facebook", href: "#", Icon: FacebookMark },
  { label: "Grabit on Instagram", href: "#", Icon: InstagramMark },
  { label: "Grabit on LinkedIn", href: "#", Icon: LinkedInMark },
];

export function Footer() {
  return (
    <footer className="mt-auto bg-ink text-paper">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="max-w-sm">
            <Logo tone="inverted" />
            <p className="mt-4 text-sm leading-relaxed text-paper-200/70">
              {siteConfig.description}
            </p>

            <ul className="mt-6 flex items-center gap-2">
              {socials.map(({ label, href, Icon }) => (
                <li key={label}>
                  <Link
                    href={href}
                    aria-label={label}
                    className="grid size-10 place-items-center rounded-full border border-paper-200/20 text-paper-200/80 transition-colors hover:border-brand hover:text-brand"
                  >
                    <Icon className="size-4" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {footerNav.map((section) => (
            <nav key={section.title} aria-labelledby={`footer-${section.title}`}>
              <h2
                id={`footer-${section.title}`}
                className="text-overline uppercase text-brand"
              >
                {section.title}
              </h2>
              <ul className="mt-4 flex flex-col gap-3">
                {section.items.map((item) => (
                  <li key={`${section.title}-${item.label}`}>
                    <Link
                      href={item.href}
                      className="text-sm text-paper-200/70 underline-offset-4 transition-colors hover:text-paper hover:underline"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Newsletter — interface only, as documented. */}
        <div className="mt-14 grid gap-6 border-t border-paper-200/15 pt-10 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <h2 className="font-display text-xl font-bold text-paper">
              Get new listings in your inbox
            </h2>
            <p className="mt-1 text-sm text-paper-200/60">
              We never share your email address.
            </p>
          </div>

          <div className="flex w-full gap-2 md:w-auto">
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <Input
              id="newsletter-email"
              type="email"
              placeholder="you@example.com"
              className="border-paper-200/20 bg-paper-200/10 text-paper placeholder:text-paper-200/40 md:w-72"
            />
            <Button variant="brand" className="shrink-0">
              Subscribe
            </Button>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-paper-200/15 pt-6 text-xs text-ink-300 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {siteConfig.domain}. All rights reserved.</p>
          <p className="text-paper-200/40">
            Built as a documentation-driven marketplace project.
          </p>
        </div>
      </div>
    </footer>
  );
}
