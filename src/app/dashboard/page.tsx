import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { auth } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your Grabit account dashboard.",
};

/**
 * Minimal session-protected landing page: resolves the Better Auth session
 * server-side before rendering (docs/09 §5.2) and bounces signed-out visitors
 * to /login instead of flashing a logged-out state. Role dashboards
 * (buyer/seller/admin shells) land in the dashboard phase; this page proves
 * session persistence and surfaces the signed-in identity meanwhile.
 */
export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }

  const role = session.user.role;
  const sellerStatus = session.user.sellerStatus ?? "—";

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-display-md text-ink">
            Welcome, {session.user.name}
          </h1>
          <p className="mt-2 text-ink-500">{session.user.email}</p>
        </div>
        <SignOutButton />
      </div>

      <dl className="mt-8 grid gap-4 rounded-xl border border-line bg-surface p-5 text-sm sm:grid-cols-3">
        <div>
          <dt className="font-semibold text-ink">Role</dt>
          <dd className="mt-1 text-ink-500">{role}</dd>
        </div>
        <div>
          <dt className="font-semibold text-ink">Seller status</dt>
          <dd className="mt-1 text-ink-500">{sellerStatus}</dd>
        </div>
        <div>
          <dt className="font-semibold text-ink">Business</dt>
          <dd className="mt-1 text-ink-500">
            {session.user.businessName ?? "—"}
          </dd>
        </div>
      </dl>

      {role === "seller" && session.user.sellerStatus === "pending" ? (
        <p className="mt-6 rounded-xl border border-line bg-primary-tint/60 p-5 text-sm text-ink-700">
          Your seller account is pending approval. You can browse and buy, but
          listing items unlocks once an admin approves your application.
        </p>
      ) : null}
    </main>
  );
}
