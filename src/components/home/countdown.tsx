"use client";

import { useSyncExternalStore } from "react";

function subscribe(tick: () => void) {
  const timer = setInterval(tick, 1000);
  return () => clearInterval(timer);
}

const currentSecond = () => Math.floor(Date.now() / 1000);
const serverSecond = () => null;

/** Time left until `endsAt`; zeros when there is no end time or it has passed. */
export function Countdown({ endsAt }: { endsAt: string | null }) {
  // The server renders zeros; the browser takes over after hydration.
  const now = useSyncExternalStore(subscribe, currentSecond, serverSecond);
  const left =
    endsAt && now !== null ? Math.max(0, Math.floor(Date.parse(endsAt) / 1000) - now) : 0;

  const units = [
    { label: "Days", value: Math.floor(left / 86400) },
    { label: "Hours", value: Math.floor(left / 3600) % 24 },
    { label: "Minutes", value: Math.floor(left / 60) % 60 },
    { label: "Seconds", value: left % 60 },
  ];

  return (
    <div role="timer" aria-label="Time left in the flash sale" className="flex items-start gap-1.5">
      {units.map((unit, index) => (
        <div key={unit.label} className="flex items-start gap-1.5">
          {index > 0 ? (
            <span aria-hidden="true" className="pt-1.5 font-bold text-ink">
              :
            </span>
          ) : null}
          <p className="w-12 text-center">
            <span className="grid h-9 place-items-center rounded-md bg-[#14344c] text-sm font-bold tabular-nums text-[#faf8f4] dark:border dark:border-line">
              {unit.value}
            </span>
            <span className="mt-1 block text-[0.625rem] text-ink-500">{unit.label}</span>
          </p>
        </div>
      ))}
    </div>
  );
}
