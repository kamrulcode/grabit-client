"use client";

import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { FormField } from "@/components/auth/form-field";
import { PasswordInput } from "@/components/auth/password-input";
import { PasswordRequirements } from "@/components/auth/password-requirements";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import {
  validateConfirmPassword,
  validatePassword,
  validateRequiredPassword,
} from "@/lib/validation";

const EMPTY = { current: "", next: "", confirm: "" };
type Errors = Partial<typeof EMPTY>;

/** Change password through Better Auth (docs/05 §24, account section). */
export function PasswordForm() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);

  function field(name: keyof typeof EMPTY, id: string) {
    return {
      id,
      value: values[name],
      disabled: busy,
      invalid: Boolean(errors[name]),
      "aria-describedby": errors[name] ? `${id}-error` : undefined,
      onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
        const { value } = event.target;
        setValues((current) => ({ ...current, [name]: value }));
        setErrors((current) => ({ ...current, [name]: undefined }));
      },
    };
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;

    const found: Errors = {
      current: validateRequiredPassword(values.current),
      next: validatePassword(values.next),
      confirm: validateConfirmPassword(values.next, values.confirm),
    };
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;

    setBusy(true);
    try {
      const { error } = await authClient.changePassword({
        currentPassword: values.current,
        newPassword: values.next,
        // Anyone else signed in with the old password is signed out.
        revokeOtherSessions: true,
      });

      if (error) {
        if (error.code === "INVALID_PASSWORD") {
          setErrors({ current: "That isn't your current password" });
        } else {
          toast.error("Couldn't change your password", {
            description: error.message ?? "Please try again.",
          });
        }
        return;
      }

      setValues(EMPTY);
      toast.success("Password changed");
    } catch {
      toast.error("Couldn't change your password", {
        description: "Please check your connection and try again.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      className="flex flex-col gap-4 rounded-md border border-line bg-surface p-4 sm:p-6"
    >
      <h2 className="font-display text-lg font-bold text-ink">Change password</h2>

      <FormField id="current-password" label="Current password" error={errors.current}>
        <PasswordInput {...field("current", "current-password")} autoComplete="current-password" />
      </FormField>
      <FormField id="new-password" label="New password" error={errors.next}>
        <PasswordInput {...field("next", "new-password")} autoComplete="new-password" />
        <PasswordRequirements value={values.next} />
      </FormField>
      <FormField id="confirm-password" label="Confirm new password" error={errors.confirm}>
        <PasswordInput {...field("confirm", "confirm-password")} autoComplete="new-password" />
      </FormField>

      <Button type="submit" disabled={busy} className="self-stretch sm:self-end">
        {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
        Update password
      </Button>
    </form>
  );
}
