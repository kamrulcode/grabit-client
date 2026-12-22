import { redirect } from "next/navigation";

import { requireSession } from "@/lib/auth-guard";
import { dashboardPathFor } from "@/lib/auth-routing";

/**
 * `/dashboard` with no segment routes by role (docs/05 §3).
 *
 * Login and registration both land here rather than guessing a destination,
 * so the role→route mapping lives in exactly one place.
 */
export default async function DashboardIndexPage() {
  const user = await requireSession("/dashboard");
  redirect(dashboardPathFor(user));
}
