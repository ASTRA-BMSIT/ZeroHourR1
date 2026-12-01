"use client";

import { useState } from "react";
import { api, type AdminSubmission } from "@/lib/api";
import { FLAG_LABELS } from "@/lib/contract";
import { formatDateTime } from "@/lib/format";
import type { SubmissionStatus } from "@/lib/types";
import { startDownload } from "../download";
import { ConfirmButton, Notice, Pill } from "../ui";
import { useAction } from "./useAction";

const STATUS: Record<SubmissionStatus, [string, "neutral" | "good" | "warn" | "bad"]> = {
  pending: ["Waiting", "neutral"],
  grading: ["Grading", "warn"],
  graded: ["Graded", "good"],
  failed: ["Failed", "bad"],
};

export function SubmissionCard({
  submission,
  replaced,
  maxScore,
  onChanged,
}: {
  submission: AdminSubmission;
  replaced: boolean;
  maxScore: number;
  onChanged: () => Promise<void>;
}) {
  const { evaluation, team, status } = submission;
  const [open, setOpen] = useState(false);
  // null means "not edited", so the box follows the saved or suggested score.
  const [draft, setDraft] = useState<string | null>(null);
  const { busy, notice, run } = useAction();

  const score = draft ?? String(evaluation?.final_score ?? evaluation?.ai_score ?? "");
  const value = Number(score);
  const valid = score.trim() !== "" && value >= 0 && value <= maxScore;
  // While a report is queued, a score saved now would be overwritten by the grader.
  const scorable = status === "graded" || status === "failed";
  const [statusLabel, statusTone] = STATUS[status];

  async function act(action: () => Promise<void>, success: string) {
    if (await run(action, success)) {
      setDraft(null);
      await onChanged();
    }
  }

  const save = (published: boolean, message: string) =>
    act(
      () => api.saveEvaluation(submission.id, { final_score: value, published }),
      message,
    );

  return (
    <article className="panel p-0!">
      <button
        type="button"
        className="flex w-full cursor-pointer flex-wrap items-center gap-x-4 gap-y-2 p-4 text-left hover:bg-elevated/60"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span className="min-w-40 flex-1">
          <span className="block font-display text-xl font-bold uppercase wrap-anywhere">
            {team.team_name}
          </span>
          <span className="block text-xs text-ink-2">
            {formatDateTime(submission.uploaded_at)}
          </span>
        </span>
        <span className="flex flex-wrap items-center gap-2">
          {replaced && <Pill>Replaced</Pill>}
          <Pill tone={statusTone}>{statusLabel}</Pill>
          {evaluation && evaluation.flags.length > 0 && (
            <Pill tone="bad">
              {evaluation.flags.length} flag{evaluation.flags.length > 1 ? "s" : ""}
            </Pill>
          )}
          {evaluation?.published ? (
            <Pill tone="good">Published {evaluation.final_score}</Pill>
          ) : (
            evaluation?.ai_score != null && <Pill tone="warn">AI {evaluation.ai_score}</Pill>
          )}
        </span>
        <span aria-hidden className="font-mono text-accent">
          {open ? "−" : "+"}
        </span>
      </button>

      {open && (
        <div className="space-y-4 border-t border-line p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-sm wrap-anywhere">
              {submission.file_name} · Leader: {team.leader_name}
            </p>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() =>
                void run(
                  () =>
                    startDownload(
                      () => api.getSubmissionUrl(submission.file_path),
                      `${team.team_name} - ${submission.file_name}`,
                    ),
                  "Download started.",
                )
              }
            >
              Download report
            </button>
          </div>

          {replaced && (
            <Notice tone="warning">
              The team uploaded a newer report. This one counts only if no newer report is
              published.
            </Notice>
          )}
          {evaluation && evaluation.flags.length > 0 && (
            <Notice tone="error">
              Check before publishing:{" "}
              {evaluation.flags.map((flag) => FLAG_LABELS[flag] ?? flag).join("; ")}.
            </Notice>
          )}

          {evaluation?.breakdown && evaluation.breakdown.length > 0 && (
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Criterion</th>
                    <th scope="col">Marks</th>
                    <th scope="col">Grader’s comment</th>
                  </tr>
                </thead>
                <tbody>
                  {evaluation.breakdown.map((item) => (
                    <tr key={item.key}>
                      <td>{item.label}</td>
                      <td className="whitespace-nowrap font-mono">
                        {item.score} / {item.max}
                      </td>
                      <td className="min-w-48 text-ink-2">{item.comment}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {evaluation?.feedback && (
            <p className="whitespace-pre-wrap text-ink-2">{evaluation.feedback}</p>
          )}

          {scorable ? (
            <div className="flex flex-wrap items-end gap-3">
              <label className="block">
                <span className="eyebrow">Final score (0–{maxScore})</span>
                <input
                  type="number"
                  min={0}
                  max={maxScore}
                  step="any"
                  className="field mt-1 w-36!"
                  value={score}
                  onChange={(event) => setDraft(event.target.value)}
                />
              </label>
              <button
                type="button"
                className="btn"
                disabled={busy || !valid}
                onClick={() => void save(true, "Score published.")}
              >
                {evaluation?.published ? "Update score" : "Publish"}
              </button>
              {evaluation?.published ? (
                <ConfirmButton
                  className="btn btn-danger"
                  confirmLabel="Confirm unpublish"
                  disabled={busy || !valid}
                  onConfirm={() => void save(false, "Removed from the leaderboard.")}
                >
                  Unpublish
                </ConfirmButton>
              ) : (
                <button
                  type="button"
                  className="btn btn-ghost"
                  disabled={busy || !valid}
                  onClick={() => void save(false, "Draft saved. Not visible to teams.")}
                >
                  Save draft
                </button>
              )}
              <ConfirmButton
                className="btn btn-danger"
                confirmLabel="Confirm: discard score and regrade"
                disabled={busy}
                onConfirm={() => void act(() => api.regrade(submission.id), "Queued for regrading.")}
              >
                Regrade
              </ConfirmButton>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-ink-2">
                {status === "pending"
                  ? "Waiting for the grader. Check that it is running."
                  : "The grader is reading this report."}
              </p>
              {status === "grading" && (
                <ConfirmButton
                  confirmLabel="Confirm requeue"
                  disabled={busy}
                  onConfirm={() => void act(() => api.regrade(submission.id), "Queued again.")}
                >
                  Stuck? Queue again
                </ConfirmButton>
              )}
            </div>
          )}
          {notice}
        </div>
      )}
    </article>
  );
}
