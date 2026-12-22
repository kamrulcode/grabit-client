import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type Tone = "neutral" | "success" | "warning" | "danger" | "info";

const TONE_STYLES: Record<Tone, { ring: string; icon: string }> = {
  neutral: { ring: "border-line bg-paper-200", icon: "text-ink-500" },
  success: { ring: "border-success/30 bg-success-tint", icon: "text-success" },
  warning: { ring: "border-warning/30 bg-warning-tint", icon: "text-warning" },
  danger: { ring: "border-danger/30 bg-danger-tint", icon: "text-danger" },
  info: { ring: "border-info/30 bg-info-tint", icon: "text-info" },
};

interface StatusPanelProps {
  icon: LucideIcon;
  title: string;
  description?: ReactNode;
  tone?: Tone;
  /** Short uppercase label above the title. */
  eyebrow?: string;
  /** Buttons or links, rendered in a responsive row. */
  actions?: ReactNode;
  /** Extra content between the description and the actions. */
  children?: ReactNode;
  className?: string;
}

/**
 * The centred outcome panel used by 404, /unauthorized, the pending-seller
 * gate and (later) the payment result pages — docs/04 §6.7, shell G.
 */
export function StatusPanel({
  icon: Icon,
  title,
  description,
  tone = "neutral",
  eyebrow,
  actions,
  children,
  className,
}: StatusPanelProps) {
  const styles = TONE_STYLES[tone];

  return (
    <section
      className={cn(
        "mx-auto flex w-full max-w-xl flex-col items-center px-4 py-16 text-center sm:px-6 lg:py-24",
        className,
      )}
    >
      <span
        className={cn(
          "grid size-16 place-items-center rounded-full border",
          styles.ring,
        )}
      >
        <Icon className={cn("size-7", styles.icon)} aria-hidden="true" />
      </span>

      {eyebrow ? (
        <p className="mt-6 text-overline uppercase text-primary">{eyebrow}</p>
      ) : null}

      <h1 className="mt-3 font-display text-display-md text-balance text-ink">
        {title}
      </h1>

      {description ? (
        <div className="mt-3 text-pretty text-ink-500">{description}</div>
      ) : null}

      {children}

      {actions ? (
        <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          {actions}
        </div>
      ) : null}
    </section>
  );
}
