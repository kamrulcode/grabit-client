import type { Metadata } from "next";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";

import { StatusPanel } from "@/components/feedback/status-panel";
import { buttonVariants } from "@/components/ui/button";
import { getSessionUser } from "@/lib/auth-guard";
import { dashboardPathFor } from "@/lib/auth-routing";

export const metadata: Metadata = {
  title: "Unauthorized",
  description: "You do not have permission to view this page.",
};

const ROLE_LABEL: Record<string, string> = {
  admin: "an admin",
  seller: "a seller",
  user: "a buyer",
};

/**
 * 403 landing — docs/05 §16.
 *
 * Deliberately explains *which* role is signed in, so the visitor understands
 * why they were turned away rather than assuming the app is broken, and is
 * offered the dashboard they can actually reach.
 */
export default async function UnauthorizedPage() {
  const user = await getSessionUser();

  return (
    <StatusPanel
      icon={ShieldAlert}
      tone="danger"
      eyebrow="403"
      title="You don't have access to this page"
      description={
        user ? (
          <>
            You are signed in as {ROLE_LABEL[user.role] ?? "a buyer"}, and this
            page belongs to a different role. Grabit keeps buyer, seller and
            admin areas strictly separate.
          </>
        ) : (
          <>
            This page is only available to signed-in accounts with the right
            role.
          </>
        )
      }
      actions={
        user ? (
          <>
            <Link href={dashboardPathFor(user)} className={buttonVariants()}>
              Go to my dashboard
            </Link>
            <Link href="/" className={buttonVariants({ variant: "outline" })}>
              Back to homepage
            </Link>
          </>
        ) : (
          <>
            <Link href="/login" className={buttonVariants()}>
              Log in
            </Link>
            <Link href="/" className={buttonVariants({ variant: "outline" })}>
              Back to homepage
            </Link>
          </>
        )
      }
    />
  );
}
