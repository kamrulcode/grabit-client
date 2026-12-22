import type { SessionUser } from "@/lib/auth-guard";

const SELLER_STATUS_LABEL: Record<string, string> = {
  pending: "Pending review",
  approved: "Approved",
  rejected: "Rejected",
  suspended: "Suspended",
};

/**
 * Shared header for the three role dashboards until the real overviews land
 * in docs/15 Phase 3. It exists so the guards have something concrete to
 * protect, and so the signed-in identity — including the role the account was
 * actually created with — is visible for verification.
 */
export function AccountSummary({
  user,
  heading,
  description,
}: {
  user: SessionUser;
  heading: string;
  description: string;
}) {
  return (
    <>
      <h1 className="font-display text-display-md text-ink">{heading}</h1>
      <p className="mt-2 text-body-lg text-ink-500">{description}</p>

      <dl className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-md border border-line bg-surface p-5">
          <dt className="text-xs font-medium text-ink-500">Signed in as</dt>
          <dd className="mt-1 truncate font-display text-base font-bold text-ink">
            {user.email}
          </dd>
        </div>
        <div className="rounded-md border border-line bg-surface p-5">
          <dt className="text-xs font-medium text-ink-500">Role</dt>
          <dd className="mt-1 font-display text-base font-bold capitalize text-ink">
            {user.role}
          </dd>
        </div>
        <div className="rounded-md border border-line bg-surface p-5">
          <dt className="text-xs font-medium text-ink-500">Seller status</dt>
          <dd className="mt-1 font-display text-base font-bold text-ink">
            {user.sellerStatus
              ? (SELLER_STATUS_LABEL[user.sellerStatus] ?? user.sellerStatus)
              : "—"}
          </dd>
        </div>
      </dl>
    </>
  );
}
