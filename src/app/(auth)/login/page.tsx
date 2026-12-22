import { Suspense } from "react";
import type { Metadata } from "next";

import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Grabit account to buy, sell and track your orders.",
};

export default function LoginPage() {
  // LoginForm reads `?next=` with useSearchParams, which needs a Suspense
  // boundary so the rest of the page can still be prerendered.
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
