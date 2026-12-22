import type { Metadata } from "next";

import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Create an account",
  description:
    "Join Grabit to buy pre-owned goods from verified sellers, or apply to start selling.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
