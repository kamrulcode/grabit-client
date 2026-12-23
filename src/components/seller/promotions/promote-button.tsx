"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Loader2, Megaphone } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { PROMOTION_PLANS, promotionsService, type PromotionDays } from "@/lib/api";
import { toUserMessage } from "@/lib/api/errors";
import { formatTaka } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Pick a plan, then leave for the payment gateway. */
export function PromoteButton({
  listingId,
  title,
  extend,
}: {
  listingId: string;
  title: string;
  /** Already featured by a paid plan; this adds time to it. */
  extend: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [days, setDays] = useState<PromotionDays>(7);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  /** Set when the server charges something other than what was shown. */
  const [repriced, setRepriced] = useState<{ amount: number; url: string } | null>(null);
  const sending = useRef(false);

  // Coming Back from the gateway can restore this page mid-redirect.
  useEffect(() => {
    function reset(event: PageTransitionEvent) {
      if (!event.persisted) return;
      sending.current = false;
      setBusy(false);
      setOpen(false);
    }
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  function goTo(url: string) {
    // Only ever a web page, whatever the reply says.
    if (!/^https?:\/\//i.test(url)) throw new Error("Unexpected payment address");
    window.location.assign(url);
  }

  async function pay() {
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    setProblem(null);
    try {
      if (repriced) return goTo(repriced.url);
      const { amount, gatewayUrl } = await promotionsService.create(listingId, days);
      if (amount === PROMOTION_PLANS.find((plan) => plan.days === days)?.price) {
        return goTo(gatewayUrl);
      }
      setRepriced({ amount, url: gatewayUrl });
    } catch (error) {
      setProblem(toUserMessage(error));
    }
    sending.current = false;
    setBusy(false);
  }

  function change(next: boolean) {
    if (busy) return;
    // The listing may have changed. Refreshing sooner could remove this row
    // before the seller has read why.
    if (!next && problem) router.refresh();
    setOpen(next);
    setProblem(null);
    setRepriced(null);
  }

  return (
    <>
      <Button type="button" size="sm" variant={extend ? "outline" : "default"} onClick={() => change(true)}>
        <Megaphone className="size-4" aria-hidden="true" />
        {extend ? "Extend" : "Promote"}
      </Button>

      <Dialog
        open={open}
        onOpenChange={change}
        title={extend ? "Extend promotion" : "Feature this listing"}
        description={title}
      >
        <fieldset className="mt-4 space-y-2" disabled={busy || repriced !== null}>
          <legend className="sr-only">Plan</legend>
          {PROMOTION_PLANS.map((plan) => (
            <label
              key={plan.days}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-md border px-3 py-3 text-sm",
                days === plan.days ? "border-primary bg-primary-tint" : "border-line",
              )}
            >
              <input
                type="radio"
                name={`plan-${listingId}`}
                checked={days === plan.days}
                onChange={() => setDays(plan.days)}
                className="accent-primary"
              />
              <span className="font-semibold text-ink">{plan.days} days</span>
              <span className="ml-auto font-mono font-semibold text-ink">
                {formatTaka(plan.price)}
              </span>
            </label>
          ))}
        </fieldset>
        <p className="mt-3 text-xs text-ink-500">
          Featured listings appear on the home page. You pay on the SSLCommerz
          page, and the listing is featured once the payment is confirmed.
        </p>

        {repriced ? (
          <p role="alert" className="mt-3 rounded-md bg-warning-tint px-3 py-2 text-sm text-warning">
            The price is now {formatTaka(repriced.amount)}. Continue only if that is fine.
          </p>
        ) : null}
        {problem ? (
          <p role="alert" className="mt-3 rounded-md bg-danger-tint px-3 py-2 text-sm text-danger">
            {problem}
          </p>
        ) : null}

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="ghost" disabled={busy} onClick={() => change(false)}>
            Cancel
          </Button>
          <Button type="button" disabled={busy} onClick={() => void pay()}>
            {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
            Continue to payment
          </Button>
        </div>
      </Dialog>
    </>
  );
}
