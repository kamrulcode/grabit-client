import Link from "next/link";

import { AdminAction } from "@/components/admin/admin-action";
import { StatusBadge } from "@/components/shared/status-badge";
import type { AdminUser } from "@/lib/api";
import { cn } from "@/lib/utils";

const SELLER_TONE = {
  approved: "approved",
  pending: "pending",
  rejected: "rejected",
  suspended: "cancelled",
} as const;

export function SellerStatusBadge({ status }: { status: AdminUser["sellerStatus"] }) {
  return status ? (
    <StatusBadge status={SELLER_TONE[status]} label={status} />
  ) : (
    <span className="text-ink-500">—</span>
  );
}

export function AccountBadge({ banned }: { banned: boolean }) {
  return banned ? (
    <StatusBadge status="rejected" label="Banned" />
  ) : (
    <StatusBadge status="approved" label="Active" />
  );
}

export function UserCell({ user, href }: { user: AdminUser; href: string }) {
  return (
    <>
      <Link href={href} className="font-medium text-ink hover:text-primary hover:underline">
        {user.name}
      </Link>
      <span className="block break-all text-xs text-ink-500">{user.email}</span>
    </>
  );
}

/**
 * Only what the API will accept is offered: admins cannot be banned, only
 * buyers promoted, only approved sellers suspended.
 */
export function UserActions({
  user,
  selfId,
  className,
}: {
  user: AdminUser;
  selfId: string;
  className?: string;
}) {
  if (user.role === "admin" || user.id === selfId) {
    return <span className="text-xs text-ink-500">No actions for admins</span>;
  }

  const props = { id: user.id, name: user.name };

  return (
    <div className={cn("flex flex-wrap justify-end gap-2 xl:justify-start", className)}>
      {user.role === "user" ? (
        <AdminAction kind="promote" {...props} />
      ) : null}
      {user.role === "seller" && user.sellerStatus === "approved" ? (
        <AdminAction kind="suspend" {...props} />
      ) : null}
      <AdminAction key={String(user.isBanned)} kind={user.isBanned ? "unban" : "ban"} {...props} />
    </div>
  );
}
