import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

/** Public marketing shell — navbar + footer. docs/04 §7, shell A. */
export default function MarketingLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Navbar />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
    </>
  );
}
