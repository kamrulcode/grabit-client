import Link from "next/link";
import { LayoutGrid } from "lucide-react";

import { StatusPanel } from "@/components/feedback/status-panel";
import { buttonVariants } from "@/components/ui/button";

export default function CategoryNotFound() {
  return (
    <StatusPanel
      icon={LayoutGrid}
      eyebrow="404"
      title="We couldn't find that category"
      description="It may have been renamed or retired."
      actions={
        <>
          <Link href="/categories" className={buttonVariants()}>
            All categories
          </Link>
          <Link href="/listings" className={buttonVariants({ variant: "outline" })}>
            Browse listings
          </Link>
        </>
      }
    />
  );
}
