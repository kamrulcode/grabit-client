"use client";

import { useEffect } from "react";
import Link from "next/link";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { buttonVariants } from "@/components/ui/button";
import { signOut, useSession } from "@/lib/auth-client";
import { clearAccessToken, setSessionExpiredHandler } from "@/lib/api/token";
import { cn } from "@/lib/utils";

/**
 * Session-aware header actions: Log in / Start selling when signed out, the
 * user's first name (linking to the dashboard) and Sign out when a session
 * exists. Session state comes from Better Auth's httpOnly cookie, so it
 * survives reloads (docs/09 §5.2).
 */
export function AuthNavActions({
  variant = "desktop",
}: {
  variant?: "desktop" | "mobile";
}) {
  const { data: session, isPending } = useSession();

  // When the API client decides the session is gone for good, sign out
  // server-side too instead of leaving a zombie cookie behind.
  useEffect(() => {
    setSessionExpiredHandler(() => {
      void signOut().finally(() => clearAccessToken());
    });
  }, []);

  if (variant === "mobile") {
    if (isPending) return null;
    if (session?.user) {
      return (
        <>
          <Link href="/dashboard" className={buttonVariants({ variant: "outline" })}>
            Dashboard
          </Link>
          <SignOutButton className="w-full" />
        </>
      );
    }
    return (
      <>
        <Link href="/login" className={buttonVariants({ variant: "outline" })}>
          Log in
        </Link>
        <Link href="/register" className={buttonVariants()}>
          Start selling
        </Link>
      </>
    );
  }

  if (isPending) {
    return <span className="hidden h-9 w-36 sm:block" aria-hidden="true" />;
  }

  if (session?.user) {
    const firstName = session.user.name?.trim().split(/\s+/)[0] ?? "Dashboard";
    return (
      <>
        <Link
          href="/dashboard"
          className={cn(
            buttonVariants({ variant: "ghost", size: "sm" }),
            "hidden sm:inline-flex",
          )}
        >
          {firstName}
        </Link>
        <SignOutButton className="hidden sm:inline-flex" />
      </>
    );
  }

  return (
    <>
      <Link
        href="/login"
        className={cn(
          buttonVariants({ variant: "ghost", size: "sm" }),
          "hidden sm:inline-flex",
        )}
      >
        Log in
      </Link>
      <Link
        href="/register"
        className={cn(buttonVariants({ size: "sm" }), "hidden sm:inline-flex")}
      >
        Start selling
      </Link>
    </>
  );
}
