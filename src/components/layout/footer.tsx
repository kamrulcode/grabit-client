import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { Logo } from "@/components/shared/logo";
import { SocialLinks } from "@/components/shared/social-links";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { footerNav, siteConfig } from "@/config/site";

export function Footer() {
  return (
    <footer className="mt-auto bg-band text-band-foreground">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
          <Reveal className="max-w-sm">
            <Logo tone="inverted" />
            <p className="mt-4 text-sm leading-relaxed text-band-foreground/70">
              {siteConfig.description}
            </p>

            <SocialLinks tone="inverted" className="mt-6" />
          </Reveal>

          {/*
            docs/04 §6.6 asks for these to collapse into an accordion on
            mobile. A no-JS <details> version was tried and reverted: Chrome
            now hides details content with `content-visibility` on
            ::details-content, which a child's `display` cannot override, so
            the columns disappeared at desktop widths too. Plain stacked
            columns are correct at every breakpoint; revisit with the shadcn
            Accordion if the collapse is wanted.
          */}
          {footerNav.map((section, index) => (
            <Reveal key={section.title} index={index + 1}>
            <nav aria-labelledby={`footer-${section.title}`}>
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
                      className="text-sm text-band-foreground/70 underline-offset-4 transition-colors hover:text-band-foreground hover:underline"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            </Reveal>
          ))}
        </div>

        {/* Newsletter — interface only, as documented. */}
        <div className="mt-14 grid gap-6 border-t border-band-foreground/15 pt-10 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <h2 className="font-display text-xl font-bold text-band-foreground">
              Get new listings in your inbox
            </h2>
            <p className="mt-1 text-sm text-band-foreground/60">
              Email sign-up isn&apos;t available yet.
            </p>
          </div>

          <div className="flex w-full gap-2 md:w-auto">
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <Input
              id="newsletter-email"
              type="email"
              disabled
              placeholder="you@example.com"
              className="border-band-foreground/20 bg-band-foreground/10 text-band-foreground placeholder:text-band-foreground/70 md:w-72"
            />
            <Button type="button" variant="brand" className="shrink-0" disabled>
              Subscribe
            </Button>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-band-foreground/15 pt-6 text-xs text-band-foreground/70 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {siteConfig.domain}. All rights reserved.</p>
          <p className="text-band-foreground/70">
            Built as a documentation-driven marketplace project.
          </p>
        </div>
      </div>
    </footer>
  );
}
