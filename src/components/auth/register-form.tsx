"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Loader2, Mail, User } from "lucide-react";
import { toast } from "sonner";

import {
  AccountTypeSelector,
  type AccountType,
} from "@/components/auth/account-type-selector";
import { FormField } from "@/components/auth/form-field";
import { PasswordInput } from "@/components/auth/password-input";
import { PasswordRequirements } from "@/components/auth/password-requirements";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  validateConfirmPassword,
  validateEmail,
  validateName,
  validatePassword,
} from "@/lib/validation";

interface Errors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export function RegisterForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [accountType, setAccountType] = useState<AccountType>("buyer");
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);

  const validate = (): Errors => ({
    name: validateName(name),
    email: validateEmail(email),
    password: validatePassword(password),
    confirmPassword: validateConfirmPassword(password, confirmPassword),
  });

  const showError = (field: keyof Errors) =>
    touched[field] ? errors[field] : undefined;

  function handleBlur(field: keyof Errors) {
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors(validate());
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const next = validate();
    setErrors(next);
    setTouched({
      name: true,
      email: true,
      password: true,
      confirmPassword: true,
    });

    const firstError = Object.values(next).find(Boolean);
    if (firstError) {
      toast.error("Check the form", { description: firstError });
      return;
    }

    // Frontend demo only — no account is created.
    setSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 650));
    setSubmitting(false);

    toast.success("Form validated", {
      description:
        accountType === "seller"
          ? "Sign-up is not connected yet — a real seller account would go to an admin for approval."
          : "Sign-up is not connected yet — this only demonstrates frontend validation.",
    });
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-display-md text-ink">Create your account</h1>
        <p className="mt-2 text-ink-500">
          Buy, sell, or do both. You can switch to selling at any time.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <FormField id="name" label="Full name" error={showError("name")}>
          <div className="relative">
            <User
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-300"
              aria-hidden="true"
            />
            <Input
              id="name"
              name="name"
              autoComplete="name"
              placeholder="Nabila Rahman"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => handleBlur("name")}
              aria-invalid={Boolean(showError("name")) || undefined}
              aria-describedby={showError("name") ? "name-error" : undefined}
              className="pl-10"
            />
          </div>
        </FormField>

        <FormField id="email" label="Email address" error={showError("email")}>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-300"
              aria-hidden="true"
            />
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => handleBlur("email")}
              aria-invalid={Boolean(showError("email")) || undefined}
              aria-describedby={showError("email") ? "email-error" : undefined}
              className="pl-10"
            />
          </div>
        </FormField>

        <div className="flex flex-col gap-3">
          <FormField id="password" label="Password" error={showError("password")}>
            <PasswordInput
              id="password"
              name="password"
              autoComplete="new-password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => handleBlur("password")}
              invalid={Boolean(showError("password"))}
              aria-describedby={showError("password") ? "password-error" : undefined}
            />
          </FormField>

          <PasswordRequirements value={password} />
        </div>

        <FormField
          id="confirmPassword"
          label="Confirm password"
          error={showError("confirmPassword")}
        >
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            onBlur={() => handleBlur("confirmPassword")}
            invalid={Boolean(showError("confirmPassword"))}
            aria-describedby={
              showError("confirmPassword") ? "confirmPassword-error" : undefined
            }
          />
        </FormField>

        <AccountTypeSelector value={accountType} onChange={setAccountType} />

        <Button type="submit" size="default" disabled={submitting} className="mt-1 w-full">
          {submitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Checking…
            </>
          ) : (
            "Create account"
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-500">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
