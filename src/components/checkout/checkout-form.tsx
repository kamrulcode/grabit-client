"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { AlertCircle, Loader2, Lock } from "lucide-react";

import { FormField } from "@/components/auth/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { isApiError, toUserMessage } from "@/lib/api/errors";
import { ordersService, type ShippingAddressInput } from "@/lib/api/services/orders";
import { paymentsService } from "@/lib/api/services/payments";
import {
  validateShippingAddress,
  type ShippingErrors,
} from "@/lib/validation";

const EMPTY: Required<ShippingAddressInput> = {
  fullName: "",
  phone: "",
  addressLine: "",
  city: "",
  postcode: "",
  note: "",
};

type Step = "idle" | "ordering" | "redirecting";

function failureMessage(error: unknown, orderSaved: boolean): string {
  if (orderSaved && isApiError(error) && (error.status === 502 || error.isNetworkError || error.isTimeout)) {
    return "Could not reach the payment gateway. Your order is saved, so you can try again.";
  }
  return toUserMessage(error);
}

/**
 * Shipping details, then the hand-off to the payment gateway (docs/05 §14).
 * No price is sent: the API reads it from the listing.
 */
export function CheckoutForm({
  listingId,
  defaultName,
}: {
  listingId: string;
  defaultName: string;
}) {
  const [values, setValues] = useState({ ...EMPTY, fullName: defaultName });
  const [errors, setErrors] = useState<ShippingErrors>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [step, setStep] = useState<Step>("idle");
  const sending = useRef(false);
  const busy = step !== "idle";

  // Coming back from the gateway with the Back button can restore this page
  // as it was left, overlay and all.
  useEffect(() => {
    function reset(event: PageTransitionEvent) {
      if (!event.persisted) return;
      sending.current = false;
      setStep("idle");
    }
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;

    const invalid = validateShippingAddress(values);
    setErrors(invalid);
    setFailure(null);
    const first = Object.keys(invalid)[0];
    if (first) {
      document.getElementById(first)?.focus();
      return;
    }

    sending.current = true;
    setStep("ordering");
    let orderSaved = false;

    try {
      const orderId = await ordersService.create(listingId, {
        fullName: values.fullName.trim(),
        phone: values.phone.trim(),
        addressLine: values.addressLine.trim(),
        city: values.city.trim(),
        postcode: values.postcode.trim(),
        note: values.note.trim() || undefined,
      });
      orderSaved = true;
      const gatewayUrl = await paymentsService.init(orderId);
      setStep("redirecting");
      window.location.assign(gatewayUrl);
    } catch (error) {
      sending.current = false;
      setStep("idle");
      if (isApiError(error) && error.isValidationError) {
        setErrors(
          Object.fromEntries(
            Object.entries(error.fieldErrors).map(([field, message]) => [
              field.replace(/^shippingAddress\./, ""),
              message,
            ]),
          ),
        );
      }
      setFailure(failureMessage(error, orderSaved));
    }
  }

  function field(name: keyof ShippingAddressInput) {
    return {
      id: name,
      name,
      value: values[name] ?? "",
      disabled: busy,
      "aria-invalid": errors[name] ? true : undefined,
      "aria-describedby": errors[name] ? `${name}-error` : undefined,
      onChange: (event: { target: { value: string } }) =>
        setValues((current) => ({ ...current, [name]: event.target.value })),
    };
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <h2 className="font-display text-2xl font-bold text-ink">Shipping details</h2>

      {failure ? (
        <div role="alert" className="flex items-start gap-2 rounded-md border border-danger bg-danger-tint p-4 text-sm text-danger">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">{failure}</p>
            <p className="mt-1">
              <Link href={`/listings/${listingId}`} className="underline underline-offset-4">
                Back to the listing
              </Link>
              {" · "}
              <Link href="/listings" className="underline underline-offset-4">
                Browse other listings
              </Link>
            </p>
          </div>
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="fullName" label="Full name" error={errors.fullName}>
          <Input {...field("fullName")} autoComplete="name" maxLength={60} />
        </FormField>
        <FormField id="phone" label="Mobile number" error={errors.phone} hint="For example 01712345678">
          <Input {...field("phone")} type="tel" autoComplete="tel" maxLength={20} />
        </FormField>
      </div>
      <FormField id="addressLine" label="Address" error={errors.addressLine}>
        <Input {...field("addressLine")} autoComplete="street-address" maxLength={200} />
      </FormField>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="city" label="City" error={errors.city}>
          <Input {...field("city")} autoComplete="address-level2" maxLength={50} />
        </FormField>
        <FormField id="postcode" label="Postcode" error={errors.postcode}>
          <Input {...field("postcode")} inputMode="numeric" autoComplete="postal-code" maxLength={10} />
        </FormField>
      </div>
      <FormField id="note" label="Note for the seller (optional)" error={errors.note}>
        <Textarea {...field("note")} maxLength={200} rows={3} />
      </FormField>

      <Button type="submit" size="lg" disabled={busy} className="w-full">
        {busy ? (
          <Loader2 className="size-5 animate-spin" aria-hidden="true" />
        ) : (
          <Lock className="size-5" aria-hidden="true" />
        )}
        Proceed to payment
      </Button>
      <p className="text-xs text-ink-500">
        You pay on SSLCommerz&apos;s secure page. Grabit never sees your card or wallet details.
      </p>

      {busy ? (
        <div role="status" className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-paper/90 px-6 text-center">
          <Loader2 className="size-8 animate-spin text-primary" aria-hidden="true" />
          <p className="font-semibold text-ink">
            {step === "ordering" ? "Preparing your order…" : "Taking you to the payment page…"}
          </p>
        </div>
      ) : null}
    </form>
  );
}
