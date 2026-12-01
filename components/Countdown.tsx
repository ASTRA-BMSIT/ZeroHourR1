"use client";

import { splitDuration } from "@/lib/format";

export function Countdown({ label, remainingMs }: { label: string; remainingMs: number | null }) {
  const parts = remainingMs === null ? null : splitDuration(remainingMs);
  const cells = [
    ["Days", parts?.days],
    ["Hrs", parts?.hours],
    ["Min", parts?.minutes],
    ["Sec", parts?.seconds],
  ] as const;

  return (
    <div className="panel" role="timer" aria-label={label}>
      <p className="eyebrow">{label}</p>
      <div className="mt-3 grid grid-cols-4 divide-x divide-line">
        {cells.map(([unit, value]) => (
          <div key={unit} className="px-3 first:pl-0">
            <div className="font-mono text-2xl font-semibold tabular-nums text-accent sm:text-3xl">
              {value === undefined ? "--" : String(value).padStart(2, "0")}
            </div>
            <div className="eyebrow">{unit}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
