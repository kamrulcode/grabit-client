import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

/** The lime "start selling" panel that closes content pages (docs/05 §4). */
export function CtaPanel() {
  return (
    <section className="bg-paper py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start gap-5 rounded-lg border-[1.5px] border-on-brand bg-brand p-8 text-on-brand md:flex-row md:items-center md:justify-between lg:p-10">
          <h2 className="max-w-xl font-display text-2xl font-bold text-balance">
            Got something to sell? Grab your first buyer.
          </h2>
          <Link href="/register" className={buttonVariants({ size: "lg" })}>
            Start selling
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
