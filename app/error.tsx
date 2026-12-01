"use client";

import { PageHeading } from "@/components/ui";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="shell">
      <PageHeading eyebrow="Error" title="Something broke">
        Your submitted files are not affected. Try again, and tell an organiser if it keeps
        happening.
      </PageHeading>
      <button type="button" className="btn" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
