import Link from "next/link";
import { BadgeCheck, Clock, ShieldOff, XCircle } from "lucide-react";

import { OrderTimeline } from "@/components/orders/order-timeline";
import { buttonVariants } from "@/components/ui/button";
import type { SellerApplication } from "@/lib/api";
import {
  applicationTimeline,
  type ApplicationView,
} from "@/lib/seller/application";
import { cn } from "@/lib/utils";

const CONTENT = {
  pending: {
    icon: Clock,
    tone: "border-warning/30 bg-warning-tint text-warning",
    title: "Your seller application is under review",
    description:
      "An admin is checking your details. You can keep browsing and buying in the meantime.",
    action: { href: "/listings", label: "Browse listings" },
  },
  approved: {
    icon: BadgeCheck,
    tone: "border-success/30 bg-success-tint text-success",
    title: "You're approved to sell",
    description: "Your seller account is ready.",
    action: { href: "/dashboard/seller", label: "Go to seller dashboard" },
  },
  rejected: {
    icon: XCircle,
    tone: "border-danger/30 bg-danger-tint text-danger",
    title: "Your seller application was not approved",
    description: "You can still buy on Grabit, and you can apply again.",
    action: { href: "?reapply=1", label: "Submit a new application" },
  },
  suspended: {
    icon: ShieldOff,
    tone: "border-danger/30 bg-danger-tint text-danger",
    title: "Your seller account is suspended",
    description:
      "Selling is paused on this account. You can still buy on Grabit.",
    action: { href: "/contact", label: "Contact support" },
  },
};

/** Replaces the form once there is something to report (docs/05 §13). */
export function ApplicationStatusPanel({
  view,
  application,
}: {
  view: Exclude<ApplicationView, "form">;
  application: SellerApplication | null;
}) {
  const { icon: Icon, tone, title, description, action } = CONTENT[view];
  // An application that disagrees with the account would tell two stories.
  const record = application?.status === view ? application : null;

  return (
    <section className="rounded-md border border-line bg-surface p-5 sm:p-8">
      <div className="flex flex-col gap-4 sm:flex-row">
        <span className={cn("grid size-12 shrink-0 place-items-center rounded-full border", tone)}>
          <Icon className="size-6" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-display text-xl font-bold text-ink">{title}</h2>
          <p className="mt-1 text-ink-500">{description}</p>
        </div>
      </div>

      {record?.status === "rejected" && record.rejectionReason ? (
        <p className="mt-5 rounded-md border border-danger/30 bg-danger-tint p-4 text-sm text-ink">
          <span className="font-semibold">Reason: </span>
          {record.rejectionReason}
        </p>
      ) : null}

      {record ? (
        <div className="mt-6 grid gap-6 border-t border-line pt-6 md:grid-cols-2">
          <OrderTimeline steps={applicationTimeline(record)} />
          <dl className="text-sm">
            <dt className="text-ink-500">Business name</dt>
            <dd className="break-words font-medium text-ink">{record.businessName}</dd>
            <dt className="mt-3 text-ink-500">Description</dt>
            <dd className="whitespace-pre-line break-words text-ink-700">
              {record.businessDescription}
            </dd>
          </dl>
        </div>
      ) : null}

      <Link href={action.href} className={cn(buttonVariants(), "mt-6")}>
        {action.label}
      </Link>
    </section>
  );
}
