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
import { DocumentUploadField } from "@/components/seller/document-upload-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api/client";
import {
  uploadErrorMessage,
  uploadsService,
} from "@/lib/api/services/uploads";
import { clearAccessToken } from "@/lib/api/token";
import { signUp } from "@/lib/auth-client";
import {
  validateBusinessDescription,
  validateBusinessName,
  validateConfirmPassword,
  validateDocumentFile,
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

export function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [accountType, setAccountType] = useState<AccountType>("buyer");
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [documentFile, setDocumentFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string>();
  // Set when sign-up worked but the upload did not: submitting again must not
  // try to create the same account twice.
  const [accountCreated, setAccountCreated] = useState(false);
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
          nidOrDocument: validateDocumentFile(documentFile),
        }
      : {}),
  });

  const showError = (field: keyof Errors) =>
    touched[field] ? errors[field] : undefined;

  function handleBlur(field: keyof Errors) {
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors(validate());
  }

  function selectDocument(file: File | null) {
    setDocumentFile(file);
    setUploadError(undefined);
    setTouched((t) => ({ ...t, nidOrDocument: true }));
    setErrors((current) => ({
      ...current,
      nidOrDocument: file ? validateDocumentFile(file) : undefined,
    }));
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
    setUploadError(undefined);
    if (!accountCreated) {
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
    }

    if (accountType === "seller" && documentFile) {
      // Uploads need a signed-in user, so this can only follow sign-up.
      let documentUrl: string;
      try {
        clearAccessToken();
        setProgress(0);
        documentUrl = await uploadsService.document(documentFile, setProgress);
      } catch (cause) {
        setAccountCreated(true);
        setSubmitting(false);
        setUploadError(uploadErrorMessage(cause));
        toast.error("Account created, but your document didn't upload", {
          description: uploadErrorMessage(cause),
        });
        return;
      } finally {
        setProgress(null);
      }

      try {
        await api.post("/seller-applications", {
          businessName: businessName.trim(),
          businessDescription: businessDescription.trim(),
          nidOrDocument: documentUrl,
          documentFileName: documentFile.name.slice(-255),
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
              disabled={accountCreated}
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
              disabled={accountCreated}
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
              disabled={accountCreated}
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
            disabled={accountCreated}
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

        <fieldset disabled={accountCreated} className="disabled:opacity-60">
          <AccountTypeSelector value={accountType} onChange={setAccountType} />
        </fieldset>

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

            <DocumentUploadField
              id="nidOrDocument"
              file={documentFile}
              error={uploadError ?? showError("nidOrDocument")}
              disabled={submitting}
              progress={progress}
              onSelect={selectDocument}
            />
          </>
        ) : null}

        {accountCreated ? (
          <p role="status" className="text-sm text-ink-500">
            Your account is created. Try the upload again, or{" "}
            <Link
              href="/become-seller"
              className="font-semibold text-primary underline-offset-4 hover:underline"
            >
              finish your application later
            </Link>
            .
          </p>
        ) : null}

        <Button type="submit" size="default" disabled={submitting} className="mt-1 w-full">
          {submitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              {progress === null ? "Checking…" : "Uploading document…"}
            </>
          ) : accountCreated ? (
            "Submit application"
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
