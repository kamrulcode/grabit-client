import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ShieldCheck, Store, Wallet } from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import {
  SellerApplication,
  SellerApplicationSkeleton,
} from "@/components/seller/seller-application";
import { PageHero } from "@/components/shared/page-hero";
import { requireSession } from "@/lib/auth-guard";

export const metadata: Metadata = {
  title: "Become a seller",
  description: "Apply to sell your pre-owned items on Grabit.",
};

const benefits = [
  { Icon: Store, title: "Your own listings", text: "Post items with photos, price and condition." },
  { Icon: ShieldCheck, title: "Verified badge", text: "Buyers see that your account was reviewed." },
  { Icon: Wallet, title: "Paid online", text: "Buyers pay through Grabit's checkout." },
];

const steps = ["Submit your application", "An admin reviews it", "Start listing once approved"];

function WhySell() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h2 className="font-display text-lg font-bold text-ink">Why sell on Grabit</h2>
        <ul className="mt-4 flex flex-col gap-4">
          {benefits.map(({ Icon, title, text }, index) => (
            <Reveal as="li" from="left" key={title} index={index} className="flex gap-3">
              <Icon className="size-6 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <p className="font-medium text-ink">{title}</p>
                <p className="text-sm text-ink-500">{text}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
      <div>
        <h2 className="font-display text-lg font-bold text-ink">What happens next</h2>
        <ol className="mt-4 flex flex-col gap-3">
          {steps.map((step, index) => (
            <li key={step} className="flex items-center gap-3 text-sm text-ink-700">
              <span className="grid size-7 shrink-0 place-items-center rounded-full border border-line font-mono text-xs">
                {index + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/** Become a Seller — docs/05 §13. */
export default async function BecomeSellerPage({
  searchParams,
}: PageProps<"/become-seller">) {
  const user = await requireSession("/become-seller");
  if (user.role === "admin") redirect("/dashboard/admin");
  const reapply = (await searchParams).reapply === "1";

  return (
    <>
      <PageHero
        eyebrow="Sell on Grabit"
        title="Become a seller"
        description="Tell us about your business. An admin reviews every application before anything can be listed."
      />
      <section className="bg-paper py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Suspense fallback={<SellerApplicationSkeleton />}>
            <SellerApplication user={user} reapply={reapply} aside={<WhySell />} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
