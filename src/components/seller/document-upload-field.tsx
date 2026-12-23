"use client";

import { useEffect, useRef } from "react";
import { FileText, X } from "lucide-react";

import { FormField } from "@/components/auth/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DOCUMENT_TYPES, IMAGE_TYPES } from "@/lib/validation";

function fileSize(bytes: number) {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** A local thumbnail; nothing is sent anywhere to draw it. */
function ImagePreview({ file }: { file: File }) {
  const image = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const element = image.current;
    if (!element) return;

    const url = URL.createObjectURL(file);
    element.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    // eslint-disable-next-line @next/next/no-img-element -- a blob: URL has nothing to optimise
    <img
      ref={image}
      alt="Preview of the selected document"
      className="size-16 shrink-0 rounded-md border border-line object-cover"
    />
  );
}

/** The NID or business document: one image or PDF. */
export function DocumentUploadField({
  id,
  file,
  error,
  disabled,
  progress,
  onSelect,
}: {
  id: string;
  file: File | null;
  error?: string;
  disabled: boolean;
  /** 0–1 while the file is being sent, otherwise `null`. */
  progress: number | null;
  onSelect: (file: File | null) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const percent = progress === null ? null : Math.round(progress * 100);

  function remove() {
    // Without this, choosing the same file again fires no change event.
    if (input.current) input.current.value = "";
    onSelect(null);
    input.current?.focus();
  }

  return (
    <FormField
      id={id}
      label="NID or business document"
      error={error}
      hint="JPG, PNG, WebP or PDF, up to 4 MB. Used to verify your application."
    >
      <Input
        ref={input}
        id={id}
        type="file"
        accept={DOCUMENT_TYPES.join(",")}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : `${id}-hint`}
        className="py-2"
        onChange={(event) => onSelect(event.target.files?.[0] ?? null)}
      />

      {file ? (
        <div className="flex items-center gap-3 rounded-md border border-line p-2">
          {IMAGE_TYPES.includes(file.type) ? (
            <ImagePreview file={file} />
          ) : (
            <span className="grid size-16 shrink-0 place-items-center rounded-md bg-secondary text-ink-500">
              <span className="flex flex-col items-center gap-1">
                <FileText className="size-6" aria-hidden="true" />
                {file.type === "application/pdf" ? (
                  <span className="text-xs font-semibold">PDF</span>
                ) : null}
              </span>
            </span>
          )}

          <p className="min-w-0 flex-1 text-sm text-ink-700">
            <span className="block break-all">{file.name}</span>
            <span className="text-ink-500">{fileSize(file.size)}</span>
          </p>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={disabled}
            onClick={remove}
            aria-label={`Remove ${file.name}`}
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        </div>
      ) : null}

      {percent !== null ? (
        <div className="flex flex-col gap-1">
          <div
            role="progressbar"
            aria-label="Uploading document"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            className="h-1.5 overflow-hidden rounded-full bg-secondary"
          >
            <div
              className="h-full bg-primary transition-[width]"
              style={{ width: `${percent}%` }}
            />
          </div>
          <p className="text-xs text-ink-500">
            {percent < 100 ? `Uploading… ${percent}%` : "Processing…"}
          </p>
        </div>
      ) : null}
    </FormField>
  );
}
