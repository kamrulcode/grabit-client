import { UserRound } from "lucide-react";

import { SectionProblem } from "@/components/dashboard/section-problem";
import { PasswordForm } from "@/components/profile/password-form";
import { ProfileForm } from "@/components/profile/profile-form";
import { loadProfile } from "@/lib/dashboard/buyer";

/** Profile settings, shared by the buyer and seller dashboards. */
export async function ProfileSettings({ role }: { role: "user" | "seller" }) {
  const profile = await loadProfile();

  // Without the saved values a form could overwrite them with blanks.
  if (profile.status !== "ok") {
    return <SectionProblem status={profile.status} icon={UserRound} what="profile details" />;
  }

  return (
    <div className="flex flex-col gap-5">
      <ProfileForm
        profile={profile.data}
        isSeller={role === "seller"}
        roleLabel={role === "seller" ? "Seller" : "Buyer"}
      />
      <div className="lg:ml-[19.25rem]">
        <PasswordForm />
      </div>
    </div>
  );
}
