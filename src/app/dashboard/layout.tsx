import type { ReactNode } from "react";

import { requireSession } from "@/lib/auth-guard";

/**
 * The first guard in the chain for every dashboard (docs/05 §3).
 *
 * This layout runs on the server for every /dashboard/** request, so the
 * session is resolved before any HTML is produced. Signed-out visitors are
 * redirected to /login with `?next=` pointing back here; banned accounts are
 * sent to /login?reason=banned. Role checks happen one level down, in each
 * role segment, because only those segments know which role they belong to.
 *
 * Because this is a Server Component there is no "session loading" render to
 * misinterpret — which is exactly why refreshing a private route keeps a
 * signed-in user on the page instead of bouncing them to /login.
 */
export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireSession("/dashboard");

  return <>{children}</>;
}
