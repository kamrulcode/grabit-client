import Link from "next/link";

import { HomeLogo } from "@/components/home/home-logo";
import { homeContainer } from "@/components/home/styles";
import { Reveal } from "@/components/motion/reveal";
import {
  FacebookMark,
  InstagramMark,
  LinkedInMark,
  XMark,
} from "@/components/shared/social-icons";
import { footerNav, siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

const socials = [
  { label: "Grabit on X", Icon: XMark },
  { label: "Grabit on Facebook", Icon: FacebookMark },
  { label: "Grabit on Instagram", Icon: InstagramMark },
  { label: "Grabit on LinkedIn", Icon: LinkedInMark },
];

export function HomeFooter() {
  return (
    <footer className="mt-auto bg-paper-200">
      <div className={cn(homeContainer, "pb-6 pt-12")}>
        <div className="grid gap-10 sm:grid-cols-3 lg:grid-cols-[1.6fr_1fr_1fr_1fr_2.4fr] lg:gap-6">
          <Reveal className="max-w-60 sm:col-span-3 lg:col-span-1">
            <HomeLogo />
            <p className="mt-3 text-xs leading-relaxed text-ink-500">{siteConfig.description}</p>
            {/* Placeholder links — no accounts are connected yet. */}
            <ul className="mt-4 flex gap-2">
              {socials.map(({ label, Icon }) => (
                <li key={label}>
                  <Link
                    href="#"
                    aria-label={label}
                    className="grid size-8 place-items-center rounded-full bg-strip text-ink transition-colors hover:bg-brand hover:text-on-brand dark:bg-surface"
                  >
                    <Icon className="size-3.5" />
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>

          {footerNav.map((section, index) => (
            <Reveal key={section.title} index={index + 1}>
            <nav aria-label={section.title}>
              <h2 className="text-overline uppercase text-ink-500">{section.title}</h2>
              <ul className="mt-3 flex flex-col gap-2.5">
                {section.items.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="text-xs font-medium text-ink underline-offset-4 hover:underline"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            </Reveal>
          ))}

          {/* Newsletter — interface only, as documented. */}
          <div className="sm:col-span-3 lg:col-span-1">
            <h2 className="text-xl font-bold tracking-tight text-ink">
              Get new listings in your inbox
            </h2>
            <p className="mt-1.5 text-xs text-ink-500">Email sign-up isn&apos;t available yet.</p>
            <div className="mt-3 flex max-w-sm items-center rounded-full bg-surface p-1">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                disabled
                placeholder="you@example.com"
                className="h-9 min-w-0 flex-1 bg-transparent px-3 text-xs text-ink placeholder:text-ink-500"
              />
              <button
                type="button"
                disabled
                className="h-9 shrink-0 rounded-full bg-strip px-5 text-xs font-semibold text-ink"
              >
                Subscribe
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-ink/10 pt-5 text-[0.6875rem] text-ink-500 sm:flex-row sm:justify-between">
          <p>© 2026 {siteConfig.domain}. All rights reserved.</p>
          <p>Built as a documentation-driven marketplace project.</p>
        </div>
      </div>
    </footer>
  );
}
