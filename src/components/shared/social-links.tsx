import Link from "next/link";

import {
  FacebookMark,
  InstagramMark,
  LinkedInMark,
  XMark,
} from "@/components/shared/social-icons";
import { cn } from "@/lib/utils";

/** Placeholder links — no accounts are connected yet. */
const socials = [
  { label: "Grabit on X", href: "#", Icon: XMark },
  { label: "Grabit on Facebook", href: "#", Icon: FacebookMark },
  { label: "Grabit on Instagram", href: "#", Icon: InstagramMark },
  { label: "Grabit on LinkedIn", href: "#", Icon: LinkedInMark },
];

export function SocialLinks({
  tone = "default",
  className,
}: {
  /** `inverted` for dark bands such as the footer. */
  tone?: "default" | "inverted";
  className?: string;
}) {
  return (
    <ul className={cn("flex items-center gap-2", className)}>
      {socials.map(({ label, href, Icon }) => (
        <li key={label}>
          <Link
            href={href}
            aria-label={label}
            className={cn(
              "grid size-10 place-items-center rounded-full border transition-colors",
              tone === "inverted"
                ? "border-band-foreground/20 text-band-foreground/80 hover:border-brand hover:text-brand"
                : "border-line text-ink-700 hover:border-primary hover:text-primary",
            )}
          >
            <Icon className="size-4" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
