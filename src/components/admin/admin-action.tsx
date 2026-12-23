"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Ban,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Pause,
  Pencil,
  Plus,
  RotateCcw,
  Star,
  StarOff,
  Store,
  Trash2,
  Undo2,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { adminService, categoriesService, isApiError, listingsService } from "@/lib/api";
import { actionErrorMessage } from "@/lib/orders/outcome";

interface Field {
  name: string;
  label: string;
  type: "text" | "textarea" | "checkbox";
  required?: boolean;
  min?: number;
  max?: number;
}

interface Definition {
  label: string;
  icon: LucideIcon;
  title: (name: string) => string;
  description: string;
  confirm: string;
  success: string;
  variant?: "default" | "outline" | "destructive";
  fields?: Field[];
  run: (id: string, values: Record<string, string>) => Promise<unknown>;
}

const reason = (required: boolean, min: number): Field => ({
  name: "reason",
  label: required ? "Reason" : "Reason (optional)",
  type: "textarea",
  required,
  min,
  max: 300,
});

const CATEGORY_FIELDS: Field[] = [
  { name: "name", label: "Name", type: "text", required: true, min: 2, max: 50 },
  { name: "description", label: "Description", type: "textarea", max: 300 },
  { name: "isActive", label: "Active: shown to buyers and sellers", type: "checkbox" },
];

const categoryInput = (v: Record<string, string>) => ({
  name: v.name,
  description: v.description,
  isActive: v.isActive === "true",
});

/** Every admin mutation, with the words that explain it before it happens. */
const ACTIONS = {
  ban: {
    label: "Ban", icon: Ban, variant: "destructive",
    title: (n) => `Ban ${n}?`,
    description: "They lose access immediately. You can unban them later.",
    confirm: "Ban account", success: "Account banned",
    run: (id) => adminService.ban(id),
  },
  unban: {
    label: "Unban", icon: RotateCcw, variant: "outline",
    title: (n) => `Unban ${n}?`,
    description: "Their access is restored.",
    confirm: "Unban account", success: "Account unbanned",
    run: (id) => adminService.unban(id),
  },
  promote: {
    label: "Promote", icon: Store, variant: "outline",
    title: (n) => `Promote ${n} to seller?`,
    description: "They become an approved seller at once, without an application.",
    confirm: "Promote to seller", success: "Account promoted to seller",
    fields: [
      { name: "businessName", label: "Business name (optional)", type: "text", min: 2, max: 80 },
      { name: "businessDescription", label: "Business description (optional)", type: "textarea", min: 20, max: 500 },
    ],
    run: (id, v) =>
      adminService.promote(id, {
        ...(v.businessName ? { businessName: v.businessName } : {}),
        ...(v.businessDescription ? { businessDescription: v.businessDescription } : {}),
      }),
  },
  suspend: {
    label: "Suspend", icon: Pause, variant: "destructive",
    title: (n) => `Suspend ${n} as a seller?`,
    description: "Their listings are hidden from buyers. The dashboard cannot reinstate a suspended seller yet.",
    confirm: "Suspend seller", success: "Seller suspended",
    run: (id) => adminService.suspend(id),
  },
  approveApplication: {
    label: "Approve", icon: Check,
    title: (n) => `Approve ${n}?`,
    description: "The applicant becomes a seller and is notified.",
    confirm: "Approve application", success: "Application approved",
    run: (id) => adminService.approveApplication(id),
  },
  rejectApplication: {
    label: "Reject", icon: X, variant: "destructive",
    title: (n) => `Reject ${n}?`,
    description: "The applicant is notified and sees your reason.",
    confirm: "Reject application", success: "Application rejected",
    fields: [reason(true, 10)],
    run: (id, v) => adminService.rejectApplication(id, v.reason),
  },
  approveListing: {
    label: "Approve", icon: Check,
    title: (n) => `Approve “${n}”?`,
    description: "It goes live on the marketplace and the seller is notified.",
    confirm: "Approve listing", success: "Listing approved",
    run: (id) => listingsService.approve(id),
  },
  rejectListing: {
    label: "Reject", icon: X, variant: "destructive",
    title: (n) => `Reject “${n}”?`,
    description: "The seller is notified and sees your reason.",
    confirm: "Reject listing", success: "Listing rejected",
    fields: [reason(true, 10)],
    run: (id, v) => listingsService.reject(id, v.reason),
  },
  featureListing: {
    label: "Feature", icon: Star, variant: "outline",
    title: (n) => `Feature “${n}”?`,
    description: "It appears in the featured section of the home page.",
    confirm: "Feature listing", success: "Listing featured",
    run: (id) => listingsService.setFeatured(id, true),
  },
  unfeatureListing: {
    label: "Unfeature", icon: StarOff, variant: "outline",
    title: (n) => `Unfeature “${n}”?`,
    description: "It leaves the featured section but stays on the marketplace.",
    confirm: "Unfeature listing", success: "Listing unfeatured",
    run: (id) => listingsService.setFeatured(id, false),
  },
  deleteListing: {
    label: "Remove", icon: Trash2, variant: "destructive",
    title: (n) => `Remove “${n}”?`,
    description: "It disappears from the marketplace. Existing orders are kept. This cannot be undone here.",
    confirm: "Remove listing", success: "Listing removed",
    run: (id) => listingsService.remove(id),
  },
  createCategory: {
    label: "New category", icon: Plus,
    title: () => "New category",
    description: "Sellers choose from active categories when they list an item.",
    confirm: "Create category", success: "Category created",
    fields: CATEGORY_FIELDS,
    run: (_, v) => categoriesService.create(categoryInput(v)),
  },
  editCategory: {
    label: "Edit", icon: Pencil, variant: "outline",
    title: (n) => `Edit ${n}`,
    description: "Changes show wherever the category appears.",
    confirm: "Save changes", success: "Category updated",
    fields: CATEGORY_FIELDS,
    run: (id, v) => categoriesService.update(id, categoryInput(v)),
  },
  activateCategory: {
    label: "Activate", icon: Eye, variant: "outline",
    title: (n) => `Activate ${n}?`,
    description: "It becomes visible to buyers and sellers again.",
    confirm: "Activate", success: "Category activated",
    run: (id) => categoriesService.update(id, { isActive: true }),
  },
  deactivateCategory: {
    label: "Deactivate", icon: EyeOff, variant: "outline",
    title: (n) => `Deactivate ${n}?`,
    description: "It is hidden from public browsing. Its existing listings stay valid.",
    confirm: "Deactivate", success: "Category deactivated",
    run: (id) => categoriesService.update(id, { isActive: false }),
  },
  deleteCategory: {
    label: "Delete", icon: Trash2, variant: "destructive",
    title: (n) => `Delete ${n}?`,
    description: "This cannot be undone. A category with any listing attached cannot be deleted.",
    confirm: "Delete category", success: "Category deleted",
    run: (id) => categoriesService.remove(id),
  },
  refundOrder: {
    label: "Refund", icon: Undo2, variant: "destructive",
    title: (n) => `Refund ${n}?`,
    description: "The whole amount is refunded and both buyer and seller are notified. This cannot be undone.",
    confirm: "Issue refund", success: "Order refunded",
    fields: [reason(true, 10)],
    run: (id, v) => adminService.refund(id, v.reason),
  },
  cancelOrder: {
    label: "Cancel order", icon: X, variant: "destructive",
    title: (n) => `Cancel ${n}?`,
    description: "The unpaid order is closed. This cannot be undone.",
    confirm: "Cancel order", success: "Order cancelled",
    fields: [reason(false, 3)],
    run: (id, v) => adminService.cancelOrder(id, v.reason || undefined),
  },
  deleteReview: {
    label: "Remove", icon: Trash2, variant: "destructive",
    title: (n) => `Remove the review by ${n}?`,
    description: "It is deleted for good, the seller's rating is recalculated and the order can be reviewed again.",
    confirm: "Remove review", success: "Review removed",
    run: (id) => adminService.deleteReview(id),
  },
} satisfies Record<string, Definition>;

export type AdminActionKind = keyof typeof ACTIONS;

/** Problems a field would be rejected for, worded for the person typing. */
function check(fields: Field[], values: Record<string, string>) {
  const errors: Record<string, string> = {};
  for (const { name, type, required, min } of fields) {
    const length = (values[name] ?? "").length;
    if (type === "checkbox") continue;
    if (required && length === 0) errors[name] = "This field is required.";
    else if (min && length > 0 && length < min) errors[name] = `Use at least ${min} characters.`;
  }
  return errors;
}

/**
 * One confirmed admin step. Server Components name it by `kind`; the request
 * itself lives here, because functions cannot cross to the client.
 */
export function AdminAction({
  kind,
  id = "",
  name = "",
  initial,
  note,
  afterHref,
}: {
  kind: AdminActionKind;
  id?: string;
  /** What the action is about, for the dialog title and screen readers. */
  name?: string;
  initial?: Record<string, string>;
  /** An extra line under the description, such as the amount. */
  note?: string;
  /** Where to go afterwards, when the current page will no longer exist. */
  afterHref?: string;
}) {
  const action: Definition = ACTIONS[kind];
  const fields = action.fields ?? [];
  const Icon = action.icon;

  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [refreshing, startRefresh] = useTransition();
  // State updates are async; the ref stops a double submit sending twice.
  const sending = useRef(false);

  function start() {
    setValues(initial ?? {});
    setErrors({});
    setFailure(null);
    setOpen(true);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (sending.current) return;

    const trimmed = Object.fromEntries(
      Object.entries(values).map(([key, value]) => [key, value.trim()]),
    );
    const problems = check(fields, trimmed);
    setErrors(problems);
    setFailure(null);
    if (Object.keys(problems).length > 0) return;

    sending.current = true;
    setBusy(true);
    try {
      await action.run(id, trimmed);
      setOpen(false);
      toast.success(action.success);
      startRefresh(() => (afterHref ? router.push(afterHref) : router.refresh()));
    } catch (error) {
      const message = actionErrorMessage(error, action.label);
      setFailure(message);
      toast.error(message);
      if (isApiError(error)) {
        setErrors(error.fieldErrors);
        // The record moved on without us: show where it is now.
        if (error.status === 409) startRefresh(() => router.refresh());
      }
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  const set = (key: string, value: string) => setValues((now) => ({ ...now, [key]: value }));

  return (
    <>
      <Button
        type="button"
        size="sm"
        variant={action.variant ?? "default"}
        disabled={refreshing}
        aria-label={name ? `${action.label}: ${name}` : action.label}
        onClick={start}
      >
        <Icon className="size-4" aria-hidden="true" />
        {action.label}
      </Button>

      <Dialog
        open={open}
        onOpenChange={(next) => (busy ? undefined : setOpen(next))}
        title={action.title(name)}
        description={action.description}
      >
        <form noValidate onSubmit={submit} className="text-left">
          {note ? <p className="mt-3 text-sm font-medium text-ink">{note}</p> : null}

          {fields.map((field) => {
            const inputId = `${kind}-${id || "new"}-${field.name}`;
            if (field.type === "checkbox") {
              return (
                <label key={field.name} className="mt-4 flex items-center gap-2 text-sm text-ink">
                  <input
                    type="checkbox"
                    className="size-4 accent-primary"
                    checked={values[field.name] === "true"}
                    onChange={(e) => set(field.name, String(e.target.checked))}
                  />
                  {field.label}
                </label>
              );
            }

            const Control = field.type === "textarea" ? Textarea : Input;
            return (
              <div key={field.name} className="mt-4 flex flex-col gap-1.5">
                <Label htmlFor={inputId}>{field.label}</Label>
                <Control
                  id={inputId}
                  value={values[field.name] ?? ""}
                  maxLength={field.max}
                  required={field.required}
                  aria-invalid={Boolean(errors[field.name])}
                  aria-describedby={errors[field.name] ? `${inputId}-error` : undefined}
                  onChange={(e) => set(field.name, e.target.value)}
                />
                {errors[field.name] ? (
                  <p id={`${inputId}-error`} className="text-xs text-danger">{errors[field.name]}</p>
                ) : null}
              </div>
            );
          })}

          {failure ? (
            <p role="alert" className="mt-4 rounded-md bg-danger-tint p-3 text-sm text-danger">
              {failure}
            </p>
          ) : null}

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" disabled={busy} onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy} variant={action.variant === "destructive" ? "destructive" : "default"}>
              {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              {action.confirm}
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
