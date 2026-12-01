"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import type { Viewer } from "@/lib/api";
import { Loading, Notice } from "./ui";
import { useViewer } from "./ViewerProvider";

/**
 * Shows `children` only to the given role. This is for convenience, not security:
 * the database's Row Level Security decides what each account can read or change.
 */
export function RequireRole<R extends Viewer["role"]>({
  role,
  children,
}: {
  role: R;
  children: (viewer: Extract<Viewer, { role: R }>) => React.ReactNode;
}) {
  const { viewer, error, retry } = useViewer();
  const router = useRouter();

  useEffect(() => {
    if (viewer === null) router.replace("/login");
  }, [viewer, router]);

  if (error) {
    return (
      <div className="shell space-y-3">
        <Notice tone="error">Could not check your sign-in: {error}</Notice>
        <button type="button" className="btn btn-sm" onClick={retry}>
          Try again
        </button>
      </div>
    );
  }
  if (!viewer) {
    return (
      <div className="shell">
        <Loading label="Checking sign-in" />
      </div>
    );
  }
  if (viewer.role !== role) {
    return (
      <div className="shell space-y-3">
        <Notice tone="warning">
          {role === "admin"
            ? "This page is for organisers."
            : "This page is for teams. You are signed in as an organiser."}
        </Notice>
        <Link href={viewer.role === "admin" ? "/admin" : "/mission"} className="btn btn-sm">
          Go to your page
        </Link>
      </div>
    );
  }
  return <>{children(viewer as Extract<Viewer, { role: R }>)}</>;
}
