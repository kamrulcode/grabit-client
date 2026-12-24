"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Camera, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { FormField } from "@/components/auth/form-field";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  isApiError,
  toUserMessage,
  uploadsService,
  usersService,
  type ProfileUpdate,
  type UserProfile,
} from "@/lib/api";
import { uploadErrorMessage } from "@/lib/api/services/uploads";
import { useSession } from "@/lib/auth-client";
import { formatMonthYear } from "@/lib/format";
import { initialsFor } from "@/lib/initials";
import {
  ADDRESS_MAX,
  AVATAR_MAX_BYTES,
  BUSINESS_DESCRIPTION_MAX,
  BUSINESS_NAME_MAX,
  IMAGE_TYPES,
  normalizePhone,
  validateBusinessDescription,
  validateBusinessName,
  validateName,
  validatePhone,
} from "@/lib/validation";

type Field = "name" | "phone" | "address" | "businessName" | "businessDescription";
type Values = Record<Field, string>;

function valuesOf(profile: UserProfile): Values {
  return {
    name: profile.name,
    phone: profile.phone,
    address: profile.address,
    businessName: profile.businessName,
    businessDescription: profile.businessDescription,
  };
}

/** The fields that differ from what is saved, as the API expects them. */
function changesBetween(values: Values, saved: Values): ProfileUpdate {
  const changes: ProfileUpdate = {};
  for (const key of Object.keys(values) as Field[]) {
    const next = key === "phone" ? normalizePhone(values[key]) : values[key].trim();
    if (next !== saved[key]) changes[key] = next;
  }
  return changes;
}

/**
 * Personal (and, for sellers, business) details — docs/05 §24 and §32. Email
 * and role are shown but cannot be changed; the API ignores them anyway.
 */
export function ProfileForm({
  profile,
  isSeller,
  roleLabel,
}: {
  profile: UserProfile;
  isSeller: boolean;
  roleLabel: string;
}) {
  const router = useRouter();
  const { refetch } = useSession();
  const fileInput = useRef<HTMLInputElement>(null);
  const [saved, setSaved] = useState(() => valuesOf(profile));
  const [values, setValues] = useState(() => valuesOf(profile));
  const [image, setImage] = useState(profile.image);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const changes = changesBetween(values, saved);
  const dirty = Object.keys(changes).length > 0;

  /** The header avatar and name come from the session, so both re-read it. */
  function refreshAccount() {
    void refetch();
    router.refresh();
  }

  function field(name: Field) {
    return {
      id: name,
      value: values[name],
      disabled: saving,
      "aria-invalid": Boolean(errors[name]),
      "aria-describedby": errors[name] ? `${name}-error` : undefined,
      onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { value } = event.target;
        setValues((current) => ({ ...current, [name]: value }));
        setErrors((current) => ({ ...current, [name]: undefined }));
      },
    };
  }

  function validate(): Partial<Record<Field, string>> {
    return {
      name: validateName(values.name),
      phone: validatePhone(values.phone),
      address:
        values.address.trim().length > ADDRESS_MAX
          ? `Keep it to ${ADDRESS_MAX} characters or fewer`
          : undefined,
      // Left alone, an empty business field is not an error: an account
      // promoted by an admin starts without them.
      businessName:
        isSeller && "businessName" in changes
          ? validateBusinessName(values.businessName)
          : undefined,
      businessDescription:
        isSeller && "businessDescription" in changes
          ? validateBusinessDescription(values.businessDescription)
          : undefined,
    };
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (saving || !dirty) return;

    const next = validate();
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;

    setSaving(true);
    try {
      const updated = valuesOf(await usersService.update(changes));
      setSaved(updated);
      setValues(updated);
      toast.success("Profile saved");
      refreshAccount();
    } catch (error) {
      if (isApiError(error)) setErrors(error.fieldErrors);
      toast.error("Couldn't save your profile", { description: toUserMessage(error) });
    } finally {
      setSaving(false);
    }
  }

  async function changePhoto(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    // Cleared so that choosing the same file again still fires.
    input.value = "";
    if (!file) return;

    if (!IMAGE_TYPES.includes(file.type)) {
      toast.error("Use a JPG, PNG or WebP image");
      return;
    }
    if (file.size === 0 || file.size > AVATAR_MAX_BYTES) {
      toast.error("The photo must be 2 MB or smaller");
      return;
    }

    const previous = image;
    const preview = URL.createObjectURL(file);
    setImage(preview);
    setUploading(true);
    try {
      const url = await uploadsService.avatar(file);
      const updated = await usersService.update({ profileImage: url });
      setImage(updated.image ?? url);
      toast.success("Photo updated");
      refreshAccount();
    } catch (error) {
      setImage(previous);
      toast.error("Couldn't change your photo", {
        description: uploadErrorMessage(error),
      });
    } finally {
      URL.revokeObjectURL(preview);
      setUploading(false);
    }
  }

  const since = profile.createdAt ? formatMonthYear(profile.createdAt) : "";

  return (
    <div className="grid gap-5 lg:grid-cols-[18rem_minmax(0,1fr)] lg:items-start">
      <section
        aria-label="Your profile"
        className="flex flex-col items-center gap-3 rounded-md border border-line bg-surface p-5 text-center"
      >
        <div className="relative">
          <Avatar className="size-28">
            {image ? <AvatarImage src={image} alt="" /> : null}
            <AvatarFallback className="bg-primary-tint text-2xl font-semibold text-primary">
              {initialsFor(saved.name, profile.email)}
            </AvatarFallback>
          </Avatar>
          {uploading ? (
            <span className="absolute inset-0 grid place-items-center rounded-full bg-black/45 text-white">
              <Loader2 className="size-6 animate-spin" aria-hidden="true" />
              <span className="sr-only">Uploading photo</span>
            </span>
          ) : null}
        </div>

        <input
          ref={fileInput}
          type="file"
          accept={IMAGE_TYPES.join(",")}
          onChange={(event) => void changePhoto(event)}
          className="hidden"
        />
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={uploading}
          onClick={() => fileInput.current?.click()}
        >
          <Camera className="size-4" aria-hidden="true" />
          Change photo
        </Button>
        <p className="text-xs text-ink-500">JPG, PNG or WebP, up to 2 MB</p>

        <div className="min-w-0 max-w-full">
          <p className="truncate font-display text-lg font-bold text-ink">
            {saved.name || "Your account"}
          </p>
          <p className="truncate text-sm text-ink-500">{profile.email}</p>
          <p className="mt-2 inline-block rounded-sm bg-primary-tint px-2 py-0.5 text-overline uppercase text-primary">
            {roleLabel}
          </p>
          {since ? <p className="mt-2 text-xs text-ink-500">Member since {since}</p> : null}
        </div>
      </section>

      <form
        onSubmit={submit}
        noValidate
        className="flex min-w-0 flex-col gap-5 rounded-md border border-line bg-surface p-4 sm:p-6"
      >
        {isSeller ? (
          <fieldset className="flex flex-col gap-4">
            <legend className="mb-3 font-display text-lg font-bold text-ink">
              Business details
            </legend>
            {!saved.businessName || !saved.businessDescription ? (
              <p className="rounded-md bg-warning-tint p-3 text-sm text-warning">
                Complete your business profile so buyers can trust you.
              </p>
            ) : null}
            <FormField id="businessName" label="Business name" error={errors.businessName}>
              <Input {...field("businessName")} maxLength={BUSINESS_NAME_MAX} autoComplete="organization" />
            </FormField>
            <FormField
              id="businessDescription"
              label="Business description"
              error={errors.businessDescription}
              hint="At least 20 characters"
            >
              <Textarea {...field("businessDescription")} maxLength={BUSINESS_DESCRIPTION_MAX} rows={4} />
            </FormField>
          </fieldset>
        ) : null}

        <fieldset className="flex flex-col gap-4">
          <legend className="mb-3 font-display text-lg font-bold text-ink">
            Personal details
          </legend>
          <FormField id="name" label="Name" error={errors.name}>
            <Input {...field("name")} maxLength={60} autoComplete="name" />
          </FormField>
          <FormField id="email" label="Email" hint="Your email can't be changed">
            <Input id="email" type="email" value={profile.email} readOnly aria-describedby="email-hint" className="cursor-not-allowed border-dashed text-ink-500" />
          </FormField>
          <FormField id="phone" label="Phone number" error={errors.phone} hint="Optional, for example 01712345678">
            <Input {...field("phone")} type="tel" autoComplete="tel" />
          </FormField>
          <FormField id="address" label="Address" error={errors.address} hint="Optional">
            <Textarea {...field("address")} maxLength={ADDRESS_MAX} rows={3} autoComplete="street-address" />
          </FormField>
        </fieldset>

        <div className="flex flex-col-reverse gap-2 border-t border-line pt-4 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={!dirty || saving}
            onClick={() => {
              setValues(saved);
              setErrors({});
            }}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={!dirty || saving}>
            {saving ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
            Save changes
          </Button>
        </div>
      </form>
    </div>
  );
}
