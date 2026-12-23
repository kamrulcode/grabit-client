import type { Metadata } from "next";
import Link from "next/link";

import { BackLink, Card, Facts, loadRecord } from "@/components/admin/detail";
import { AccountBadge, SellerStatusBadge, UserActions } from "@/components/admin/user-parts";
import { StatusBadge } from "@/components/shared/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { adminService } from "@/lib/api";
import { requireRole } from "@/lib/auth-guard";
import { formatDate, formatTaka } from "@/lib/format";

export const metadata: Metadata = { title: "Account" };

export default async function AdminUserPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const admin = await requireRole("admin", `/dashboard/admin/users/${id}`);
  const { record: user, problem } = await loadRecord(id, (options) => adminService.user(id, options));
  const back = <BackLink href="/dashboard/admin/users">All users</BackLink>;

  if (!user) {
    return <div className="flex flex-col gap-4">{back}{problem}</div>;
  }

  const link = buttonVariants({ variant: "outline", size: "sm" });

  return (
    <div className="flex flex-col gap-4">
      {back}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-lg font-bold text-ink">{user.name}</h2>
        <UserActions user={user} selfId={admin.id} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
        <Card title="Profile">
          <Facts
            rows={[
              ["Email", user.email],
              ["Phone", user.phone],
              ["Address", user.address],
              ["Role", <span key="r" className="capitalize">{user.role === "user" ? "buyer" : user.role}</span>],
              ["Account", <AccountBadge key="a" banned={user.isBanned} />],
              ["Seller status", user.sellerStatus && <SellerStatusBadge status={user.sellerStatus} />],
              ["Business", user.businessName],
              ["About the business", user.businessDescription],
              ["Joined", user.createdAt && formatDate(user.createdAt)],
            ]}
          />
        </Card>

        <Card title="Activity">
          <Facts
            rows={[
              ["Orders placed", user.stats?.orderCount],
              ["Total spent", user.stats && formatTaka(user.stats.totalSpent)],
              ["Listings", user.stats?.listingCount],
              ["Sales", user.stats?.salesCount],
              ["Reviews received", user.stats?.reviewCount],
            ]}
          />
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href={`/dashboard/admin/orders?buyerId=${user.id}`} className={link}>Their orders</Link>
            {user.role === "seller" ? (
              <>
                <Link href={`/dashboard/admin/orders?sellerId=${user.id}`} className={link}>Their sales</Link>
                <Link href={`/dashboard/admin/listings?status=all&sellerId=${user.id}`} className={link}>Their listings</Link>
              </>
            ) : null}
          </div>
          {user.isBanned ? (
            <p className="mt-3 text-sm text-ink-500">
              <StatusBadge status="rejected" label="Banned" /> accounts cannot sign in.
            </p>
          ) : null}
        </Card>
      </div>
    </div>
  );
}
