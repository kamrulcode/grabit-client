import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { Store } from "lucide-react";

import { SectionProblem } from "@/components/dashboard/section-problem";
import { SellerApplicationForm } from "@/components/seller/application-form";
import { ApplicationStatusPanel } from "@/components/seller/application-status";
import { Skeleton } from "@/components/ui/skeleton";
import { sellerApplicationsService } from "@/lib/api";
import type { SessionUser } from "@/lib/auth-guard";
import { apiSessionOptions } from "@/lib/dashboard/api-session";
import { loadSection } from "@/lib/dashboard/load";
import { applicationView } from "@/lib/seller/application";

export function SellerApplicationSkeleton() {
  return (
    <div role="status" aria-label="Checking your application" className="flex flex-col gap-4">
      <Skeleton className="h-16" />
      <Skeleton className="h-64" />
    </div>
  );
}

/**
 * The form or the status, for both Become a Seller routes (docs/05 §13, §23).
 * Nothing renders until the existing application is known, so a returning
 * applicant never sees an empty form first.
 */
export async function SellerApplication({
  user,
  reapply,
  aside,
}: {
  user: SessionUser;
  /** The rejected applicant asked for the form again. */
  reapply: boolean;
  /** Shown beside the form only; the status panel is full width. */
  aside?: ReactNode;
}) {
  const result = await loadSection(async () =>
    sellerApplicationsService.mine(await apiSessionOptions()),
  );

  if (result.status !== "ok") {
    return (
      <SectionProblem status={result.status} icon={Store} what="application details" />
    );
  }

  const application = result.data;
  let view = applicationView(user, application);
  if (view === "rejected" && reapply) view = "form";

  if (view === "approved" && !aside && user.role === "seller") {
    redirect("/dashboard/seller");
  }

  if (view !== "form") {
    return <ApplicationStatusPanel view={view} application={application} />;
  }

  return (
    <div className={aside ? "grid gap-8 lg:grid-cols-12" : "max-w-2xl"}>
      {aside ? <div className="order-last lg:order-first lg:col-span-5">{aside}</div> : null}
      <section className={aside ? "lg:col-span-7" : undefined}>
        <div className="rounded-md border border-line bg-surface p-5 sm:p-8">
          <h2 className="mb-5 font-display text-xl font-bold text-ink">
            Seller application
          </h2>
          <SellerApplicationForm
            defaults={application?.status === "rejected" ? application : undefined}
          />
        </div>
      </section>
    </div>
  );
}
