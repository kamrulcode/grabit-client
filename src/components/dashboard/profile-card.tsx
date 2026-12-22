import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { SessionUser } from "@/lib/auth-guard";
import { loadProfile } from "@/lib/dashboard/buyer";
import { formatMonthYear } from "@/lib/format";
import { initialsFor } from "@/lib/initials";

/**
 * Name, email and avatar from `GET /users/me`. If that call fails the session
 * already holds the same three, so the card still shows the real person.
 */
export async function ProfileCard({ user }: { user: SessionUser }) {
  const profile = await loadProfile();
  const data = profile.status === "ok" ? profile.data : null;

  const name = data?.name || user.name || "Grabit buyer";
  const email = data?.email || user.email;
  const image = data?.image ?? user.image;
  const since = data?.createdAt ? formatMonthYear(data.createdAt) : "";

  return (
    <section
      aria-label="Your profile"
      className="flex items-center gap-4 rounded-md border border-line bg-surface p-4 sm:p-5"
    >
      <Avatar className="size-16 shrink-0">
        {image ? <AvatarImage src={image} alt="" /> : null}
        <AvatarFallback className="bg-primary-tint text-lg font-semibold text-primary">
          {initialsFor(name, email)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <h2 className="truncate font-display text-xl font-bold text-ink">
          {name}
        </h2>
        <p className="truncate text-sm text-ink-500">{email}</p>
        {since ? (
          <p className="mt-1 text-xs text-ink-500">Member since {since}</p>
        ) : null}
      </div>
    </section>
  );
}
