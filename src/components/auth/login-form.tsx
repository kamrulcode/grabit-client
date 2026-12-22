"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Mail, ShieldOff } from "lucide-react";
import { toast } from "sonner";

import { FormField } from "@/components/auth/form-field";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn, signOut } from "@/lib/auth-client";
import { clearAccessToken } from "@/lib/api/token";
import { postAuthDestination } from "@/lib/auth-routing";
import { validateEmail, validateRequiredPassword } from "@/lib/validation";

interface Errors {
  email?: string;
  password?: string;
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);

  const reason = searchParams.get("reason");

  // A banned account still holds a valid session cookie. The dashboard guard
  // cannot clear it (Server Components cannot write cookies), so it sends the
  // visitor here and the sign-out happens in the browser.
  useEffect(() => {
    if (reason !== "banned") return;
    void signOut().finally(() => clearAccessToken());
  }, [reason]);

  const validate = (): Errors => ({
    email: validateEmail(email),
    password: validateRequiredPassword(password),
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
    setTouched({ email: true, password: true });

    const firstError = Object.values(next).find(Boolean);
    if (firstError) {
      toast.error("Check the form", { description: firstError });
      return;
    }

    setSubmitting(true);
    const { data, error } = await signIn.email({
      email: email.trim(),
      password,
      rememberMe: remember,
    });
    setSubmitting(false);

    if (error || !data?.user) {
      // Never reveal whether the email or the password was wrong (docs/09 §5.1).
      toast.error("Sign-in failed", {
        description: "Email or password is incorrect.",
      });
      return;
    }

    if (data.user.isBanned) {
      await signOut();
      clearAccessToken();
      toast.error("Account suspended", {
        description: "This account has been suspended.",
      });
      return;
    }

    clearAccessToken();
    router.push(postAuthDestination(data.user, searchParams.get("next")));
    router.refresh();
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-display-md text-ink">Welcome back</h1>
        <p className="mt-2 text-ink-500">
          Sign in to track your orders, manage listings and pick up where you left off.
        </p>
      </div>

      {reason === "banned" ? (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-md border border-danger/30 bg-danger-tint p-4"
        >
          <ShieldOff className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-ink">
              This account has been suspended
            </p>
            <p className="mt-1 text-sm text-ink-700">
              You have been signed out. Contact support if you think this is a
              mistake.
            </p>
          </div>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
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

        <FormField
          id="password"
          label="Password"
          error={showError("password")}
          action={
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-primary underline-offset-4 hover:underline"
            >
              Forgot password?
            </Link>
          }
        >
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={() => handleBlur("password")}
            invalid={Boolean(showError("password"))}
            aria-describedby={showError("password") ? "password-error" : undefined}
          />
        </FormField>

        <div className="flex items-center gap-2">
          <Checkbox
            id="remember"
            checked={remember}
            onCheckedChange={(checked) => setRemember(checked === true)}
          />
          <Label htmlFor="remember" className="cursor-pointer text-sm text-ink-700">
            Remember me on this device
          </Label>
        </div>

        <Button type="submit" size="default" disabled={submitting} className="mt-1 w-full">
          {submitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Checking…
            </>
          ) : (
            "Sign in"
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-500">
        New to Grabit?{" "}
        <Link
          href="/register"
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
