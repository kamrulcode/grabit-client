import Link from "next/link";
import { PackageX } from "lucide-react";

import { StatusPanel } from "@/components/feedback/status-panel";
import { buttonVariants } from "@/components/ui/button";

/**
 * Removed, unapproved and never-existed all read the same, so a visitor cannot
 * tell which listings are in moderation (docs/05 §6). Sits inside the
 * marketing layout, so it does not repeat the navbar and footer.
 */
export default function ListingNotFound() {
  return (
    <StatusPanel
      icon={PackageX}
      eyebrow="404"
      title="This listing isn't available"
      description="It may have been removed, or it may not be published yet."
      actions={
        <>
          <Link href="/listings" className={buttonVariants()}>
            Browse listings
          </Link>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Back to homepage
          </Link>
        </>
      }
    />
  );
}
