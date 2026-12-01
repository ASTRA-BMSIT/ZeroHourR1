"use client";

import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { usePolled } from "./hooks";
import { Loading, Notice, Pill } from "./ui";
import { useViewer } from "./ViewerProvider";

export function LeaderboardTable() {
  const { data: rows, error, refresh } = usePolled(() => api.getLeaderboard(), 20_000);
  const { viewer } = useViewer();
  const ownTeam = viewer?.role === "team" ? viewer.team.team_name : null;

  return (
    <div className="space-y-4">
      {error && (
        <Notice tone="error">
          Could not refresh the leaderboard: {error}
          {rows && " Showing the last results received."}
        </Notice>
      )}

      <div className="panel">
        <div className="flex items-center justify-between gap-3">
          <p className="eyebrow">Updates every 20 seconds</p>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => void refresh()}>
            Refresh
          </button>
        </div>

        {!rows ? (
          !error && <Loading label="Loading standings" />
        ) : rows.length === 0 ? (
          <p className="py-10 text-center text-ink-2">No scores have been published yet.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Rank</th>
                  <th scope="col">Team</th>
                  <th scope="col" className="text-right!">
                    Score
                  </th>
                  <th scope="col" className="hidden sm:table-cell">
                    Submitted
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const own = row.team_name === ownTeam;
                  return (
                    <tr key={row.team_name} className={own ? "bg-accent/15" : undefined}>
                      <td
                        className={`font-mono text-lg font-semibold ${row.rank <= 3 ? "text-accent" : "text-ink-2"}`}
                      >
                        {String(row.rank).padStart(2, "0")}
                      </td>
                      <td className="font-display text-xl font-bold uppercase wrap-anywhere">
                        {row.team_name} {own && <Pill tone="warn">Your team</Pill>}
                      </td>
                      <td className="text-right font-mono text-lg font-semibold tabular-nums">
                        {row.score}
                      </td>
                      <td className="hidden font-mono text-xs text-ink-2 sm:table-cell">
                        {formatDateTime(row.submitted_at)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
