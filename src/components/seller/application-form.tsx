"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { FormField } from "@/components/auth/form-field";
import { DocumentUploadField } from "@/components/seller/document-upload-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  isApiError,
  sellerApplicationsService,
  toUserMessage,
  uploadsService,
} from "@/lib/api";
import { uploadErrorMessage } from "@/lib/api/services/uploads";
import {
  BUSINESS_DESCRIPTION_MAX,
  BUSINESS_NAME_MAX,
  validateBusinessDescription,
  validateBusinessName,
  validateDocumentFile,
} from "@/lib/validation";

type Errors = {
  businessName?: string;
  businessDescription?: string;
  document?: string;
};

export function SellerApplicationForm({
  defaults,
}: {
  /** Carried over from a rejected application. */
  defaults?: { businessName: string; businessDescription: string };
}) {
  const router = useRouter();
  const [businessName, setBusinessName] = useState(defaults?.businessName ?? "");
  const [description, setDescription] = useState(
    defaults?.businessDescription ?? "",
  );
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [progress, setProgress] = useState<number | null>(null);
  const [step, setStep] = useState<"idle" | "uploading" | "submitting" | "done">(
    "idle",
  );
  const [refreshing, startRefresh] = useTransition();
  const sending = useRef(false);
  // A retry after a failed submit must not upload the same document twice.
  const uploaded = useRef<{ file: File; url: string } | null>(null);
  const busy = step !== "idle" || refreshing;

  /** The server page re-reads the application and swaps in its status. */
  const showStatus = () => startRefresh(() => router.refresh());

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;

    const next: Errors = {
      businessName: validateBusinessName(businessName),
      businessDescription: validateBusinessDescription(description),
      document: validateDocumentFile(file),
    };
    setErrors(next);
    const invalid = Object.entries(next).find(([, message]) => message);
    if (invalid || !file) {
      if (invalid) document.getElementById(invalid[0])?.focus();
      return;
    }

    sending.current = true;

    try {
      if (uploaded.current?.file !== file) {
        setStep("uploading");
        setProgress(0);
        try {
          const url = await uploadsService.document(file, setProgress);
          uploaded.current = { file, url };
        } catch (error) {
          setStep("idle");
          setErrors({ document: uploadErrorMessage(error) });
          toast.error("Couldn't upload your document", {
            description: uploadErrorMessage(error),
          });
          return;
        } finally {
          setProgress(null);
        }
      }

      setStep("submitting");
      await sellerApplicationsService.submit({
        businessName: businessName.trim(),
        businessDescription: description.trim(),
        nidOrDocument: uploaded.current.url,
        documentFileName: file.name.slice(-255),
      });

      setStep("done");
      toast.success("Application submitted", {
        description: "An admin will review it shortly.",
      });
      showStatus();
    } catch (error) {
      if (isApiError(error) && error.status === 409) {
        setStep("done");
        toast.info("You already have a pending application");
        showStatus();
        return;
      }

      setStep("idle");
      if (isApiError(error)) {
        const { nidOrDocument, ...fields } = error.fieldErrors;
        if (nidOrDocument) uploaded.current = null;
        setErrors({ ...fields, document: nidOrDocument });
      }
      toast.error("Couldn't submit your application", {
        description: toUserMessage(error),
      });
    } finally {
      sending.current = false;
    }
  }

  /** An error stops applying once the field is edited. */
  const clearError = (id: keyof Errors) =>
    setErrors((current) => ({ ...current, [id]: undefined }));

  const describedBy = (id: keyof Errors) =>
    errors[id] ? `${id}-error` : `${id}-hint`;

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <FormField id="businessName" label="Business name" error={errors.businessName} hint="Shown to buyers on your listings.">
        <Input
          id="businessName"
          value={businessName}
          maxLength={BUSINESS_NAME_MAX}
          autoComplete="organization"
          disabled={busy}
          aria-invalid={Boolean(errors.businessName)}
          aria-describedby={describedBy("businessName")}
          onChange={(event) => {
            setBusinessName(event.target.value);
            clearError("businessName");
          }}
        />
      </FormField>

      <FormField
        id="businessDescription"
        label="Business description"
        error={errors.businessDescription}
        hint={`What you sell and where. ${description.trim().length}/${BUSINESS_DESCRIPTION_MAX}`}
      >
        <Textarea
          id="businessDescription"
          value={description}
          maxLength={BUSINESS_DESCRIPTION_MAX}
          disabled={busy}
          aria-invalid={Boolean(errors.businessDescription)}
          aria-describedby={describedBy("businessDescription")}
          onChange={(event) => {
            setDescription(event.target.value);
            clearError("businessDescription");
          }}
        />
      </FormField>

      <DocumentUploadField
        id="document"
        file={file}
        error={errors.document}
        disabled={busy}
        progress={progress}
        onSelect={(selected) => {
          setFile(selected);
          setErrors((current) => ({
            ...current,
            document: selected ? validateDocumentFile(selected) : undefined,
          }));
        }}
      />

      <Button type="submit" size="lg" disabled={busy}>
        {busy ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : null}
        {step === "uploading"
          ? "Uploading document…"
          : step === "submitting"
            ? "Submitting…"
            : "Submit application"}
      </Button>
    </form>
  );
}
