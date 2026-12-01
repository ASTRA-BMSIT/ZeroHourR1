"use client";

import { useState } from "react";
import { api, type AdminSubmission } from "@/lib/api";
import { DEFAULT_CRITERIA } from "@/lib/contract";
import { usePolled } from "../hooks";
import { ConfirmButton, Loading, Notice } from "../ui";
import { SubmissionCard } from "./SubmissionCard";
import { useAction } from "./useAction";

export function SubmissionsPanel() {
  const { data, error, refresh } = usePolled(() => api.listAllSubmissions(), 10_000);
  const rubric = usePolled(() => api.getRubric(), 30_000);
  const [showReplaced, setShowReplaced] = useState(false);
  const { busy, notice, run } = useAction();

  const maxScore = (rubric.data?.criteria ?? DEFAULT_CRITERIA).reduce(
    (sum, item) => sum + item.max,
    0,
  );

  if (!data) return error ? <Notice tone="error">{error}</Notice> : <Loading />;

  // The list is newest first, so the first report seen for a team is the one that counts.
  const latest = new Map<string, AdminSubmission>();
  for (const item of data) if (!latest.has(item.team_id)) latest.set(item.team_id, item);
  const current = [...latest.values()];

  const waiting = current.filter((s) => s.status === "pending" || s.status === "grading").length;
  const failed = current.filter((s) => s.status === "failed").length;
  const published = current.filter((s) => s.evaluation?.published).length;
  const toReview = current.filter((s) => s.status === "graded" && !s.evaluation?.published);
  // Flagged reports must be opened and published one at a time.
  const publishable = toReview.filter(
    (s) =>
      s.evaluation &&
      s.evaluation.flags.length === 0 &&
      (s.evaluation.final_score ?? s.evaluation.ai_score) !== null,
  );

  async function publishAll() {
    await run(async () => {
      for (const item of publishable) {
        await api.saveEvaluation(item.id, {
          final_score: item.evaluation!.final_score ?? item.evaluation!.ai_score,
          published: true,
        });
      }
    }, `Published ${publishable.length} score(s).`);
    await refresh();
  }

  const stats = [
    ["Teams submitted", current.length],
    ["Waiting for grader", waiting],
    ["To review", toReview.length],
    ["Failed", failed],
    ["Published", published],
  ] as const;

  return (
    <div className="space-y-4">
      {error && <Notice tone="error">Could not refresh: {error}. Showing older results.</Notice>}

      <dl className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-5">
        {stats.map(([label, value]) => (
          <div key={label} className="bg-bg-2 px-4 py-3 last:col-span-2 sm:last:col-span-1">
            <dt className="eyebrow">{label}</dt>
            <dd className="font-mono text-2xl font-semibold text-accent">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex cursor-pointer items-center gap-2 text-ink-2">
          <input
            type="checkbox"
            className="size-4 accent-accent"
            checked={showReplaced}
            onChange={(event) => setShowReplaced(event.target.checked)}
          />
          Show replaced reports
        </label>
        <ConfirmButton
          className="btn btn-sm"
          confirmLabel={`Confirm: publish ${publishable.length}`}
          disabled={busy || publishable.length === 0}
          onConfirm={() => void publishAll()}
        >
          Publish all unflagged ({publishable.length})
        </ConfirmButton>
      </div>
      {notice}

      {data.length === 0 ? (
        <p className="panel text-ink-2">No reports have been submitted yet.</p>
      ) : (
        <ul className="space-y-3">
          {(showReplaced ? data : current).map((item) => (
            <li key={item.id}>
              <SubmissionCard
                submission={item}
                replaced={latest.get(item.team_id)?.id !== item.id}
                maxScore={maxScore}
                onChanged={refresh}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
