"use client";

import { dataMode } from "@/lib/api";
import { resetDemoData } from "@/lib/mock/mock-client";

/** Makes it obvious when the site is not connected to the real backend. */
export function ModeBanner() {
  if (dataMode === "supabase") return null;

  if (dataMode === "unconfigured") {
    return (
      <div role="alert" className="bg-danger px-4 py-2 text-center text-ink">
        This site is not connected to its database yet. Sign-in and submissions will not work.
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 bg-accent px-4 py-1.5 text-center font-mono text-xs font-semibold uppercase tracking-wider text-[#181510]">
      <span>Demo mode: made-up data, stored only in this browser</span>
      <button
        type="button"
        className="cursor-pointer underline"
        onClick={() => {
          resetDemoData();
          window.location.assign("/");
        }}
      >
        Reset demo
      </button>
    </div>
  );
}
