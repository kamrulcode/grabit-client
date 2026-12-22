"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
import { api } from "@/lib/api/client";
import { clearAccessToken } from "@/lib/api/token";
import { signUp } from "@/lib/auth-client";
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
  businessName?: string;
  businessDescription?: string;
  nidOrDocument?: string;
}

function validateBusinessName(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return "Enter your business name";
  if (trimmed.length < 2) return "Business name must be at least 2 characters";
  if (trimmed.length > 80) return "Business name must be 80 characters or fewer";
  return undefined;
}

function validateBusinessDescription(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return "Describe your business";
  if (trimmed.length < 20) return "Description must be at least 20 characters";
  if (trimmed.length > 500) return "Description must be 500 characters or fewer";
  return undefined;
}

function validateNidOrDocument(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return "Add your NID/document URL";
  try {
    const url = new URL(trimmed);
    if (
      url.protocol !== "https:" ||
      url.hostname !== "res.cloudinary.com" ||
      !url.pathname.includes("/private/")
    ) {
      return "Document must be a private Cloudinary URL";
    }
  } catch {
    return "Enter a valid document URL";
  }
  return undefined;
}

export function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [accountType, setAccountType] = useState<AccountType>("buyer");
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [nidOrDocument, setNidOrDocument] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);

  const validate = (): Errors => ({
    name: validateName(name),
    email: validateEmail(email),
    password: validatePassword(password),
    confirmPassword: validateConfirmPassword(password, confirmPassword),
    ...(accountType === "seller"
      ? {
          businessName: validateBusinessName(businessName),
          businessDescription: validateBusinessDescription(businessDescription),
          nidOrDocument: validateNidOrDocument(nidOrDocument),
        }
      : {}),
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
      businessName: true,
      businessDescription: true,
      nidOrDocument: true,
    });

    const firstError = Object.values(next).find(Boolean);
    if (firstError) {
      toast.error("Check the form", { description: firstError });
      return;
    }

    // Role/sellerStatus are never sent by the client: the server declares
    // them `input: false` and defaults every new account to role "user".
    // Seller intent is expressed only by submitting a seller application
    // after sign-up (docs/09 §4.1 Path A/B).
    setSubmitting(true);
    const { error } = await signUp.email({
      name: name.trim(),
      email: email.trim(),
      password,
      ...(accountType === "seller"
        ? {
            businessName: businessName.trim(),
            businessDescription: businessDescription.trim(),
          }
        : {}),
    });

    if (error) {
      setSubmitting(false);
      toast.error("Could not create your account", {
        description: error.message ?? "Please try again.",
      });
      return;
    }

    if (accountType === "seller") {
      try {
        await api.post("/seller-applications", {
          businessName: businessName.trim(),
          businessDescription: businessDescription.trim(),
          nidOrDocument: nidOrDocument.trim(),
        });
      } catch (cause) {
        setSubmitting(false);
        toast.error("Account created", {
          description:
            cause instanceof Error && cause.message
              ? `Your seller application could not be submitted: ${cause.message}`
              : "Your seller application could not be submitted. Please complete it from your dashboard.",
        });
        clearAccessToken();
        router.push("/dashboard");
        router.refresh();
        return;
      }
    }

    setSubmitting(false);
    clearAccessToken();
    toast.success(
      accountType === "seller"
        ? "Seller application submitted"
        : "Account created",
      {
        description:
          accountType === "seller"
            ? "An admin will review your application before you can list items."
            : "Welcome to Grabit — you can start buying right away.",
      },
    );
    router.push("/dashboard");
    router.refresh();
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

        {accountType === "seller" ? (
          <>
            <FormField
              id="businessName"
              label="Business name"
              error={showError("businessName")}
            >
              <Input
                id="businessName"
                name="businessName"
                autoComplete="organization"
                placeholder="Nabila Electronics"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                onBlur={() => handleBlur("businessName")}
                aria-invalid={Boolean(showError("businessName")) || undefined}
                aria-describedby={
                  showError("businessName") ? "businessName-error" : undefined
                }
              />
            </FormField>

            <FormField
              id="businessDescription"
              label="Business description"
              error={showError("businessDescription")}
            >
              <Input
                id="businessDescription"
                name="businessDescription"
                placeholder="Refurbished phones and laptops, serving Dhanmondi since 2019."
                value={businessDescription}
                onChange={(e) => setBusinessDescription(e.target.value)}
                onBlur={() => handleBlur("businessDescription")}
                aria-invalid={
                  Boolean(showError("businessDescription")) || undefined
                }
                aria-describedby={
                  showError("businessDescription")
                    ? "businessDescription-error"
                    : undefined
                }
              />
            </FormField>

            <FormField
              id="nidOrDocument"
              label="NID / document URL"
              hint="Private Cloudinary URL from the upload step."
              error={showError("nidOrDocument")}
            >
              <Input
                id="nidOrDocument"
                name="nidOrDocument"
                type="url"
                placeholder="https://res.cloudinary.com/…/private/docs/nid.jpg"
                value={nidOrDocument}
                onChange={(e) => setNidOrDocument(e.target.value)}
                onBlur={() => handleBlur("nidOrDocument")}
                aria-invalid={Boolean(showError("nidOrDocument")) || undefined}
                aria-describedby={
                  showError("nidOrDocument") ? "nidOrDocument-error" : undefined
                }
              />
            </FormField>
          </>
        ) : null}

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
