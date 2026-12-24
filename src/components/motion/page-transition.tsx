"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import * as m from "motion/react-m";

import { EASE } from "@/components/motion/reveal";

/** False for the page the visitor landed on, so first paint is never held back. */
let hasLoaded = false;

function Entrance({ children }: { children: ReactNode }) {
  const [animate] = useState(() => hasLoaded);

  useEffect(() => {
    hasLoaded = true;
  }, []);

  return (
    <m.div
      initial={animate ? { opacity: 0, y: 10 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: EASE }}
    >
      {children}
    </m.div>
  );
}

/** Fades each new page in after a client-side navigation. */
export function PageTransition({ children }: { children: ReactNode }) {
  return <Entrance key={usePathname()}>{children}</Entrance>;
}
