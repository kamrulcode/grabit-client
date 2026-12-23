import type { ReactNode } from "react";
import Link from "next/link";
import { Clock, ShieldOff, XCircle } from "lucide-react";

import { BasicDashboardShell } from "@/components/dashboard/basic-shell";
import { SidebarShell } from "@/components/dashboard/sidebar-shell";
import { StatusPanel } from "@/components/feedback/status-panel";
import { buttonVariants } from "@/components/ui/button";
import { evaluateSellerGate, requireRole } from "@/lib/auth-guard";
import type { GatedSellerStatus } from "@/lib/auth-guard-rules";

/**
 * Seller segment guard and the pending-seller gate (docs/05 §3, §25).
 *
 * Two checks, in order:
 *   1. the account must be a seller — anything else is a 403;
 *   2. the seller must be *approved* — otherwise the status page renders
 *      **in place of** the dashboard, rather than redirecting away.
 *
 * Putting the gate in the layout means every future /dashboard/seller/**
 * route inherits it automatically; a new page cannot forget it.
 *
 * This is a UI courtesy only. Once the Express API exists, every seller-only
 * endpoint independently returns 403 for a non-approved seller
 * (`requireApprovedSeller`, docs/09 §8.3) — removing this gate in the browser
 * would grant nothing.
 */

const GATE: Record<
  GatedSellerStatus,
  {
    icon: typeof Clock;
    tone: "warning" | "danger" | "neutral";
    title: string;
    description: string;
  }
> = {
  pending: {
    icon: Clock,
    tone: "warning",
    title: "Your seller application is under review",
    description:
      "An admin is checking your business details. You can browse and buy in the meantime — listing unlocks as soon as you are approved.",
  },
  rejected: {
    icon: XCircle,
    tone: "danger",
    title: "Your seller application was not approved",
    description:
      "You can still buy on Grabit. Check the reason sent to you, update your business details and apply again.",
  },
  suspended: {
    icon: ShieldOff,
    tone: "danger",
    title: "Your seller account is suspended",
    description:
      "Selling is paused on this account. Your existing orders are unaffected and you can still buy.",
  },
  none: {
    icon: Clock,
    tone: "neutral",
    title: "Your seller account is not set up yet",
    description:
      "Complete your business details so an admin can review your account.",
  },
};

export default async function SellerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await requireRole("seller", "/dashboard/seller");
  const outcome = evaluateSellerGate(user);

  if (outcome.type === "allow") {
    return <SidebarShell user={user}>{children}</SidebarShell>;
  }

  const gate = GATE[outcome.status];

  return (
    <BasicDashboardShell roleLabel="Seller">
      <StatusPanel
        icon={gate.icon}
        tone={gate.tone}
        eyebrow="Seller status"
        title={gate.title}
        description={gate.description}
        actions={
          <>
            {outcome.status !== "suspended" ? (
              <Link href="/become-seller" className={buttonVariants()}>
                View application
              </Link>
            ) : null}
            <Link
              href="/listings"
              className={buttonVariants({
                variant: outcome.status === "suspended" ? "default" : "outline",
              })}
            >
              Browse listings
            </Link>
            <Link href="/" className={buttonVariants({ variant: "outline" })}>
              Back to Grabit
            </Link>
          </>
        }
      />
    </BasicDashboardShell>
  );
}
