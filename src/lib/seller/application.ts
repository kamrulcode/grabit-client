import type { SellerApplication } from "@/lib/api/services/seller-applications";
import type { SellerStatus, UserRole } from "@/lib/auth-guard-rules";
import type { TimelineStep } from "@/lib/orders/timeline";

export type ApplicationView =
  | "form"
  | "pending"
  | "approved"
  | "rejected"
  | "suspended";

/**
 * What the Become a Seller page shows. The account decides first — it is what
 * the API enforces — then the latest application.
 */
export function applicationView(
  user: { role: UserRole; sellerStatus: SellerStatus | null },
  application: Pick<SellerApplication, "status"> | null,
): ApplicationView {
  if (user.role === "seller") {
    if (user.sellerStatus === "approved") return "approved";
    if (user.sellerStatus === "suspended") return "suspended";
  }

  // A seller still marked pending or rejected may have nothing on file (the
  // application failed at sign-up) or a newer one than their status shows.
  return application?.status ?? "form";
}

/** Submitted → Under review → Decision (docs/05 §25). */
export function applicationTimeline(
  application: Pick<SellerApplication, "status" | "createdAt" | "reviewedAt">,
): TimelineStep[] {
  const { status, createdAt, reviewedAt } = application;
  const decided = status !== "pending";

  return [
    { label: "Submitted", at: createdAt, done: true },
    { label: "Under review", at: null, done: true },
    {
      label:
        status === "approved"
          ? "Approved"
          : status === "rejected"
            ? "Not approved"
            : "Decision",
      at: reviewedAt,
      done: decided,
      closed: status === "rejected",
    },
  ];
}
