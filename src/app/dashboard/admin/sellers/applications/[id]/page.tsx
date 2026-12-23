import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";

import { AdminAction } from "@/components/admin/admin-action";
import { BackLink, Card, Facts, loadRecord } from "@/components/admin/detail";
import { StatusBadge } from "@/components/shared/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { adminService } from "@/lib/api";
import { requireRole } from "@/lib/auth-guard";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Seller application" };

export default async function AdminApplicationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireRole("admin", `/dashboard/admin/sellers/applications/${id}`);
  const { record: application, problem } = await loadRecord(id, (options) =>
    adminService.application(id, options),
  );
  const back = <BackLink href="/dashboard/admin/sellers">All applications</BackLink>;

  if (!application) {
    return <div className="flex flex-col gap-4">{back}{problem}</div>;
  }

  const name = application.businessName;

  return (
    <div className="flex flex-col gap-4">
      {back}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-3 font-display text-lg font-bold text-ink">
          {name}
          <StatusBadge status={application.status} />
        </h2>
        {application.status === "pending" ? (
          <div className="flex gap-2">
            <AdminAction kind="approveApplication" id={application.id} name={name} />
            <AdminAction kind="rejectApplication" id={application.id} name={name} />
          </div>
        ) : null}
      </div>

      <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
        <Card title="Application">
          <p className="mb-3 whitespace-pre-line text-sm text-ink-700">{application.businessDescription}</p>
          <Facts
            rows={[
              ["Applicant", application.applicantName],
              ["Email", application.applicantEmail],
              ["Submitted", formatDate(application.createdAt)],
              ["Reviewed", application.reviewedAt && formatDate(application.reviewedAt)],
              ["Rejection reason", application.rejectionReason],
            ]}
          />
        </Card>

        <div className="flex flex-col gap-4">
          <Card title="Identity or business document">
            {application.documentUrl ? (
              <a
                href={application.documentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                <ExternalLink className="size-4" aria-hidden="true" />
                Open document
              </a>
            ) : (
              <p className="text-sm text-ink-500">
                {application.source === "admin_promotion"
                  ? "Promoted by an admin, so there is no document."
                  : "No document was attached."}
              </p>
            )}
          </Card>

          {application.previous.length > 0 ? (
            <Card title="Earlier applications">
              <ul className="divide-y divide-line text-sm">
                {application.previous.map((earlier) => (
                  <li key={earlier.id} className="py-2">
                    <span className="flex justify-between gap-3">
                      <span className="text-ink-700">{formatDate(earlier.createdAt)}</span>
                      <StatusBadge status={earlier.status} />
                    </span>
                    {earlier.rejectionReason ? (
                      <span className="mt-1 block text-ink-500">{earlier.rejectionReason}</span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}
