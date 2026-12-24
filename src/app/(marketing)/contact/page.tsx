import type { Metadata } from "next";
import { Clock, Mail, MapPin, type LucideIcon } from "lucide-react";

import { ContactForm } from "@/components/contact/contact-form";
import { Faq } from "@/components/contact/faq";
import { Reveal } from "@/components/motion/reveal";
import { PageHero } from "@/components/shared/page-hero";
import { SocialLinks } from "@/components/shared/social-links";
import { contactDetails } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "How to reach Grabit, plus answers to common questions.",
};

const details: { label: string; value: string; Icon: LucideIcon }[] = [
  { label: "Email (placeholder)", value: contactDetails.email, Icon: Mail },
  { label: "Based in", value: contactDetails.location, Icon: MapPin },
  { label: "Response time", value: "Support is not staffed yet", Icon: Clock },
];

/** Contact — docs/05 §10. Form first on mobile, 7/5 split on desktop. */
export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Talk to Grabit"
        description="Questions about buying, selling or a listing you have seen."
      />

      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
        <Reveal from="left" className="lg:col-span-7">
          <ContactForm />
        </Reveal>

        <Reveal delay={0.1} className="lg:col-span-5">
        <aside className="h-full">
          <div className="space-y-8 lg:sticky lg:top-24">
            <ul className="divide-y divide-line rounded-md border border-line bg-surface">
              {details.map(({ label, value, Icon }) => (
                <li key={label} className="flex items-center gap-4 p-5">
                  <Icon className="size-5 shrink-0 text-primary" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-ink-500">{label}</p>
                    <p className="text-sm font-semibold text-ink">{value}</p>
                  </div>
                </li>
              ))}
            </ul>
            <SocialLinks />
            <Faq />
          </div>
        </aside>
        </Reveal>
      </div>
    </>
  );
}
