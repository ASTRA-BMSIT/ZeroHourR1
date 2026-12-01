"use client";

import { formatDateTime } from "@/lib/format";
import type { Submission, SubmissionStatus } from "@/lib/types";
import { Loading, Notice, Pill } from "../ui";

const TEAM_STATUS: Record<SubmissionStatus, [string, "neutral" | "good" | "warn"]> = {
  pending: ["Received", "neutral"],
  grading: ["Being evaluated", "warn"],
  graded: ["Evaluated", "good"],
  // Grading problems are for organisers to fix, so teams are not alarmed.
  failed: ["Under organiser review", "warn"],
};

export function SubmissionHistory({
  submissions,
  error,
}: {
  submissions: Submission[] | undefined;
  error: string | null;
}) {
  return (
    <section className="panel">
      <p className="eyebrow">Your submissions</p>
      {error && <Notice tone="error">Could not refresh: {error}</Notice>}
      {!submissions ? (
        !error && <Loading label="Loading submissions" />
      ) : submissions.length === 0 ? (
        <p className="mt-2 text-ink-2">Nothing submitted yet.</p>
      ) : (
        <ul className="mt-2 divide-y divide-line">
          {submissions.map((submission, index) => {
            const [label, tone] = TEAM_STATUS[submission.status];
            return (
              <li key={submission.id} className={`py-3 ${index > 0 ? "opacity-60" : ""}`}>
                <p className="font-mono text-sm wrap-anywhere">{submission.file_name}</p>
                <p className="text-xs text-ink-2">{formatDateTime(submission.uploaded_at)}</p>
                <div className="mt-1">
                  {index === 0 ? (
                    <Pill tone={tone}>{label}</Pill>
                  ) : (
                    <Pill>Replaced</Pill>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
