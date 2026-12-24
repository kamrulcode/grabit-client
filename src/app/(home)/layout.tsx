import type { ReactNode } from "react";
import { Instrument_Serif } from "next/font/google";

import { HomeFooter } from "@/components/home/home-footer";
import { HomeHeader } from "@/components/home/home-header";
import { PageTransition } from "@/components/motion/page-transition";

/** The italic accent in the home page headline; loaded for this page only. */
const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument",
  weight: "400",
  style: "italic",
  subsets: ["latin"],
  display: "swap",
});

/** The home page has its own header and footer; see `(marketing)` for the rest. */
export default function HomeLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`${instrumentSerif.variable} flex flex-1 flex-col`}>
      <HomeHeader />
      <main id="main" className="flex-1">
        <PageTransition>{children}</PageTransition>
      </main>
      <HomeFooter />
    </div>
  );
}
